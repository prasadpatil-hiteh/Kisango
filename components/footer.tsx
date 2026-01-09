import Link from "next/link";
import Logo from "./logo";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

// A mock function for social icons, replace with actual icons
const SocialIcon = ({ name, className }: { name: string; className?: string }) => {
    return <div className={`w-6 h-6 rounded-full bg-muted-foreground ${className}`}>{/* Placeholder */}</div>
}

const Footer = () => {
  return (
    <footer className="bg-card text-card-foreground border-t">
      <div className="container py-12 px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Logo />
            <p className="text-muted-foreground text-sm max-w-sm">
              Connecting India's farmers with buyers, workers, and resources. Join the agricultural revolution.
            </p>
            <div className="flex space-x-4 pt-2">
                {/* Replace with actual social icons */}
                <SocialIcon name="Facebook" />
                <SocialIcon name="Twitter" />
                <SocialIcon name="Instagram" />
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/market" className="text-muted-foreground hover:text-primary">Market</Link></li>
              <li><Link href="/jobs" className="text-muted-foreground hover:text-primary">Jobs</Link></li>
              <li><Link href="/land" className="text-muted-foreground hover:text-primary">Lease to Us</Link></li>
              <li><Link href="/sell" className="text-muted-foreground hover:text-primary">Sell on Kisango</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <h5 className="font-semibold text-muted-foreground text-sm mt-4 mb-2">Policies</h5>
            <ul className="space-y-2 text-sm">
              <li><Link href="/contact" className="text-muted-foreground hover:text-primary">Contact Us</Link></li>
              <li><Link href="/faq" className="text-muted-foreground hover:text-primary">FAQ</Link></li>
              <li><Link href="/terms" className="text-muted-foreground hover:text-primary">Terms of Service</Link></li>
            </ul>
            <h5 className="font-semibold text-muted-foreground text-sm mt-4 mb-2">Agreements</h5>
            <ul className="space-y-2 text-sm">
              <li><Link href="/produce-selling-agreement" className="text-muted-foreground hover:text-primary">Produce Selling</Link></li>
              <li><Link href="/worker-agreement" className="text-muted-foreground hover:text-primary">Worker Agreement</Link></li>
              <li><Link href="/farmer-agreement" className="text-muted-foreground hover:text-primary">Farmer Agreement</Link></li>
              <li><Link href="/land-lease-agreement" className="text-muted-foreground hover:text-primary">Land Lease</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
             <h4 className="font-semibold">Newsletter</h4>
             <p className="text-muted-foreground text-sm">Get the latest updates and offers.</p>
             <form className="flex space-x-2">
                <Input type="email" placeholder="Your email" className="bg-background"/>
                <Button type="submit">Subscribe</Button>
             </form>
          </div>
        </div>
        <div className="mt-12 border-t pt-6 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Kisango. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
