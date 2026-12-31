import { Facebook, Instagram, Mail } from "lucide-react";
import Link from "next/link";
import { Separator } from '@/components/ui/separator';
import Image from "next/image";

const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    {...props}
    fill="currentColor"
  >
    <path d="M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24Zm3.36 121.36a8 8 0 0 1-11.31 1.36l-24-18a8 8 0 0 1 10-12.72l18.63 13.91 18.64-13.91a8 8 0 0 1 10 12.72l-24 18Zm-3.35-26.71a12 12 0 1 1 12-12a12 12 0 0 1-12 12Zm0-88a24 24 0 0 1 23.36 19.46a8 8 0 0 1-15.86 2.08a8 8 0 0 0-15 0a8 8 0 0 1-15.86-2.08A24 24 0 0 1 128 30.64Z" />
  </svg>
);

const TikTokIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" {...props} fill="currentColor">
        <path d="M448 209.9a210.1 210.1 0 0 1 -122.8-39.25V349.38A162.6 162.6 0 1 1 185 188.31V278.2a74.62 74.62 0 1 0 52.23 71.18V0h88a121.18 121.18 0 0 0 122.77 122.77c0 29.12-10.85 55.85-29.72 76.22h.01c.15-2.24.28-4.48.37-6.73z"/>
    </svg>
);

export function Footer() {
  return (
    <footer className="border-t bg-muted/20 mt-6">
      <div className="container mx-auto px-4 py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 text-center md:text-left">
          {/* Social Media */}
          <div>
            <h3 className="font-headline font-semibold text-sm tracking-wide uppercase mb-3 text-foreground">Follow Us</h3>
            <div className="flex justify-center md:justify-start gap-4">
              <Link href="#" className="text-muted-foreground hover:text-primary"><Facebook className="h-5 w-5" /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><Instagram className="h-5 w-5" /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><TikTokIcon className="h-5 w-5" /></Link>
            </div>
          </div>
          {/* Contact Information */}
          <div>
            <h3 className="font-headline font-semibold text-sm tracking-wide uppercase mb-3 text-foreground">Contact Us</h3>
            <div className="space-y-2 text-xs text-muted-foreground">
              <p className="flex items-center justify-center md:justify-start gap-2"><Mail className="h-4 w-4" /> <span>abenadedeventures@gmail.com</span></p>
              <p className="flex items-center justify-center md:justify-start gap-2">
                <Image src="/whatsapp-logo.png" alt="WhatsApp" width={16} height={16} data-ai-hint="social media logo" />
                <span>+233 12 345 6789</span>
              </p>
            </div>
          </div>
          {/* Payment Options */}
          <div>
            <h3 className="font-headline font-semibold text-sm tracking-wide uppercase mb-3 text-foreground">We Accept</h3>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2">
                <Image src="/mtn-logo.png" alt="MTN Mobile Money" width="90" height="50" data-ai-hint="company logo" />
                <Image src="/telecel-logo.png" alt="Telecel Cash" width="80" height="40" data-ai-hint="company logo" />
            </div>
             <div className="text-xs text-muted-foreground mt-2 text-center md:text-left flex items-center justify-center md:justify-start gap-2">
                <span>Powered by</span>
                <Image src="/expresspay-logo.png" alt="expressPay" width={140} height={37} data-ai-hint="company logo" />
             </div>
          </div>
        </div>
        
        <Separator />

        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 pt-6">
          <div className="flex items-center space-x-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5 text-primary"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <circle cx="12" cy="12" r="3" className="fill-primary" />
            </svg>
            <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white">Ange<span className="text-primary">bote</span></span>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 text-xs text-muted-foreground">
             <div className="flex gap-x-4 gap-y-2 flex-wrap justify-center">
                <Link href="/terms-of-use" className="hover:text-primary transition-colors">Terms of Service</Link>
                <Link href="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</Link>
                <Link href="/mode-of-payments" className="hover:text-primary transition-colors">Mode of Payments</Link>
                <Link href="/refund-policy" className="hover:text-primary transition-colors">Refund and Returns Policy</Link>
             </div>
          </div>
          <p className="text-xs text-muted-foreground text-center md:text-right">
            © {new Date().getFullYear()} Abenadede Ventures. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
