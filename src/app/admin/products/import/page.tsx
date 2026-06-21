
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Loader2, UploadCloud } from 'lucide-react';
import { AdminAuthGuard } from '@/components/admin-auth-guard';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { useFirestore } from '@/firebase';
import { doc, writeBatch } from 'firebase/firestore';
import { z } from 'zod';
import type { Product } from '@/lib/types';
import * as XLSX from 'xlsx';

const productSchema = z.object({
  id: z.string().min(1, 'ID is required.'),
  name: z.string().min(1, 'Name is required.'),
  model: z.string().min(1, 'Model is required.'),
  description: z.string().min(1, 'Description is required.'),
  longDescription: z.string().min(1, 'Long description is required.'),
  price: z.coerce.number({ invalid_type_error: 'Price must be a number.' }),
  priceBulk: z.coerce.number({ invalid_type_error: 'Bulk price must be a number.' }),
  currency: z.enum(['GHS', 'USD', 'GBP']),
  bulkQuantityThreshold: z.coerce.number().int(),
  images: z.string().transform((val) => val.split(',').map(s => s.trim()).filter(Boolean)),
  brand: z.string().min(1, 'Brand is required.'),
  category: z.enum(['Electronics', 'Gadgets', 'Home Appliances', 'Fitness Equipment', 'Home Improvement', 'Fashion', 'Building Materials', 'Cosmetics', 'Jewellery', 'Apparel']),
  subCategory: z.string().min(1, 'Sub-category is required.'),
  tier: z.enum(['High End', 'Premium', 'Economy']),
  availability: z.enum(['Pre-order', 'Available', 'Out of Stock']),
});

function parseCsv(csv: string): any[] {
  const lines = csv.trim().split('\n');
  if (lines.length < 2) return [];
  
  const header = lines[0].split(',').map(h => h.trim());
  
  return lines.slice(1).map(line => {
    const values = line.split(',');
    return header.reduce((obj, nextKey, index) => {
      // @ts-ignore
      obj[nextKey] = values[index]?.trim();
      return obj;
    }, {});
  });
}

export default function ImportProductsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isPending, startTransition] = useTransition();
  const [file, setFile] = useState<File | null>(null);

  const processRecords = (records: any[]) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Firestore is not available.' });
      return;
    }
    if (records.length === 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'No data records found in the source.' });
      return;
    }

    startTransition(async () => {
      try {
        const batch = writeBatch(firestore);
        let count = 0;
        const errors: string[] = [];

        for (const [index, record] of records.entries()) {
          // Pre-process record to ensure all values are strings for consistent validation
          const processedRecord: { [key: string]: any } = {};
          for (const key in record) {
              if (Object.prototype.hasOwnProperty.call(record, key)) {
                  processedRecord[key] = record[key] !== null && record[key] !== undefined ? String(record[key]) : "";
              }
          }

          const validation = productSchema.safeParse(processedRecord);

          if (!validation.success) {
            const errorMessages = Object.entries(validation.error.flatten().fieldErrors).map(([field, msgs]) => `${field}: ${msgs.join(', ')}`).join('; ');
            errors.push(`Row ${index + 2}: ${errorMessages}`);
            continue; 
          }
          
          if (validation.data.images.length === 0) {
            errors.push(`Row ${index + 2}: At least one image URL is required.`);
            continue;
          }

          const productData = validation.data as Product;
          const productRef = doc(firestore, 'products', productData.id);
          
          batch.set(productRef, productData, { merge: true });
          count++;
        }

        if (count === 0 && errors.length > 0) {
          throw new Error(`No valid product records to import. ${errors.length} rows had errors. Check console for details.`);
        }
        
        if (errors.length > 0) {
            console.error("Errors during import:", errors);
            toast({
                variant: 'destructive',
                title: 'Import completed with errors',
                description: `${count} products imported. ${errors.length} rows skipped. Check console (F12) for details.`,
                duration: 10000,
            })
        } else {
            toast({
              title: 'Import Successful!',
              description: `${count} products have been imported or updated.`,
            });
        }
        
        await batch.commit();
        router.push('/admin/products');

      } catch (e: any) {
        toast({
          variant: 'destructive',
          title: 'Import Failed',
          description: e.message || 'An unknown error occurred during import.',
          duration: 10000,
        });
      }
    });
  };

  const handleCsvSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const csvData = formData.get('csvData') as string;
    if (!csvData.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'CSV data cannot be empty.' });
      return;
    }
    const records = parseCsv(csvData);
    processRecords(records);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
        setFile(event.target.files[0]);
    }
  };

  const handleFileSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please select a file to upload.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const records = XLSX.utils.sheet_to_json(worksheet);
        processRecords(records);
      } catch (err: any) {
        toast({ variant: 'destructive', title: 'File Read Error', description: err.message || 'Could not parse the file.' });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <AdminAuthGuard>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Import Products</h1>
          <p className="text-muted-foreground">Bulk add or update products by pasting CSV data or uploading a file.</p>
        </header>

        <div className="grid md:grid-cols-2 gap-8 items-start">
            <Tabs defaultValue="paste-csv" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="paste-csv">Paste CSV</TabsTrigger>
                    <TabsTrigger value="upload-file">Upload File</TabsTrigger>
                </TabsList>
                <TabsContent value="paste-csv">
                    <Card>
                        <CardHeader>
                            <CardTitle>CSV Data</CardTitle>
                            <CardDescription>Paste your comma-separated product data below.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleCsvSubmit} className="space-y-4">
                            <div>
                                <Label htmlFor="csvData" className="sr-only">CSV Data</Label>
                                <Textarea
                                id="csvData"
                                name="csvData"
                                className="min-h-72 font-mono text-xs"
                                placeholder="id,name,model,description,..."
                                disabled={isPending}
                                />
                            </div>
                            <Button type="submit" disabled={isPending} className="w-full">
                                {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importing...</> : <><UploadCloud className="mr-2 h-4 w-4" /> Process Pasted CSV</>}
                            </Button>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="upload-file">
                     <Card>
                        <CardHeader>
                            <CardTitle>Upload Spreadsheet</CardTitle>
                            <CardDescription>Upload an .xlsx, .xls, or .csv file.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleFileSubmit} className="space-y-4">
                                <div>
                                    <Label htmlFor="file-upload" className="sr-only">Upload file</Label>
                                    <Input 
                                        id="file-upload"
                                        type="file" 
                                        onChange={handleFileChange} 
                                        accept=".xlsx, .xls, .csv" 
                                        disabled={isPending}
                                    />
                                </div>
                                <Button type="submit" disabled={isPending || !file} className="w-full">
                                    {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importing...</> : <><UploadCloud className="mr-2 h-4 w-4" /> Process Uploaded File</>}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <Card className="bg-muted/50 sticky top-20">
              <CardHeader>
                <CardTitle>Formatting Guide</CardTitle>
                <CardDescription>The first row must be the header. Column order does not matter.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-xs text-muted-foreground whitespace-pre-wrap">
                  {`id,name,model,description,longDescription,price,priceBulk,currency,bulkQuantityThreshold,images,brand,category,subCategory,tier,availability
prod-001,Smart Mug,M-2,Keeps coffee hot,Details here,120,100,GHS,10,"https://url1,https://url2",BrandX,Gadgets,Kitchen,Premium,Pre-order`}
                </p>
                <div className="mt-4 text-sm text-muted-foreground">
                    <p><strong>Required Columns:</strong></p>
                    <ul className="list-disc pl-5 mt-2 space-y-1 text-xs">
                        <li>All columns shown above are required for each product.</li>
                        <li>The `id` field is crucial. If an ID already exists in the database, the product will be updated. If it's new, it will be created.</li>
                        <li>The `images` column should contain one or more URLs, separated by commas.</li>
                    </ul>
                </div>
              </CardContent>
            </Card>
        </div>
      </div>
    </AdminAuthGuard>
  );
}
