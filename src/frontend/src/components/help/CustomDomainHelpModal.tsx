import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Copy, Check, Globe, Share2, ExternalLink } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface CustomDomainHelpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CustomDomainHelpModal({ open, onOpenChange }: CustomDomainHelpModalProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const currentUrl = window.location.origin;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopyStatus('success');
      setTimeout(() => setCopyStatus('idle'), 3000);
    } catch (error) {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus('idle'), 3000);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Globe className="w-6 h-6 text-primary" />
            Custom Domain & Sharing
          </DialogTitle>
          <DialogDescription>
            Set up your own domain or share this site with others
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Share Section */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Share / Open on Another Device</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Copy this URL to open the site on your phone, tablet, or any other device:
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 p-3 bg-muted rounded-lg border border-border break-all text-sm font-mono">
                {currentUrl}
              </div>
              <Button
                onClick={handleCopyUrl}
                variant="outline"
                size="lg"
                className="shrink-0 min-w-[120px]"
              >
                {copyStatus === 'success' ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy URL
                  </>
                )}
              </Button>
            </div>
            {copyStatus === 'success' && (
              <Alert className="bg-success/10 border-success/20">
                <Check className="w-4 h-4 text-success" />
                <AlertDescription className="text-success">
                  URL copied to clipboard! You can now paste it anywhere.
                </AlertDescription>
              </Alert>
            )}
            {copyStatus === 'error' && (
              <Alert variant="destructive">
                <AlertDescription>
                  Failed to copy URL. Please select and copy the URL manually.
                </AlertDescription>
              </Alert>
            )}
          </section>

          {/* Custom Domain Section */}
          <section className="space-y-3 pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Custom Domain Setup</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Want to use your own domain name (like <span className="font-mono">yourdomain.com</span>) instead of the default URL? Here's how:
            </p>

            <div className="space-y-4 text-sm">
              <div className="space-y-2">
                <h4 className="font-semibold text-foreground">What is a Custom Domain?</h4>
                <p className="text-muted-foreground">
                  A custom domain is your own web address that you purchase from a domain registrar (like Namecheap, GoDaddy, or Cloudflare). Instead of using the default URL above, visitors can access your site through your personalized domain.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-foreground">Setup Steps:</h4>
                <ol className="list-decimal list-inside space-y-2 text-muted-foreground ml-2">
                  <li>
                    <strong className="text-foreground">Purchase a domain</strong> from a domain registrar of your choice
                  </li>
                  <li>
                    <strong className="text-foreground">Access your DNS settings</strong> in your registrar's control panel
                  </li>
                  <li>
                    <strong className="text-foreground">Add DNS records</strong> that point to this site:
                    <div className="mt-2 p-3 bg-muted rounded-lg border border-border font-mono text-xs break-all">
                      <div className="mb-1">Type: <span className="text-primary">CNAME</span></div>
                      <div className="mb-1">Name: <span className="text-primary">@</span> (or your subdomain)</div>
                      <div>Value: <span className="text-primary">{currentUrl.replace(/^https?:\/\//, '')}</span></div>
                    </div>
                  </li>
                  <li>
                    <strong className="text-foreground">Wait for DNS propagation</strong> (typically 5 minutes to 48 hours)
                  </li>
                  <li>
                    <strong className="text-foreground">Enable HTTPS</strong> through your registrar or a service like Cloudflare for secure connections
                  </li>
                </ol>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-foreground">Important Notes:</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-2">
                  <li>DNS changes can take time to propagate worldwide</li>
                  <li>HTTPS/SSL certificates are recommended for security</li>
                  <li>Some registrars offer free SSL certificates</li>
                  <li>Contact your domain registrar's support if you need help with DNS configuration</li>
                </ul>
              </div>

              <Alert className="bg-primary/5 border-primary/20">
                <ExternalLink className="w-4 h-4 text-primary" />
                <AlertDescription className="text-sm">
                  <strong className="text-foreground">Need more help?</strong> Most domain registrars provide detailed guides for setting up DNS records. Search for "DNS CNAME setup" in your registrar's help center.
                </AlertDescription>
              </Alert>
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
