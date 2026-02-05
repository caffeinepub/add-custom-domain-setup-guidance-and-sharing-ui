import { useState } from 'react';
import { ImageUploadCard } from './components/upload/ImageUploadCard';
import { GalleryGrid } from './components/gallery/GalleryGrid';
import { CustomDomainHelpModal } from './components/help/CustomDomainHelpModal';
import { Button } from './components/ui/button';
import { HelpCircle } from 'lucide-react';
import { SiCoffeescript } from 'react-icons/si';

function App() {
  const [showDomainHelp, setShowDomainHelp] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <SiCoffeescript className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Photo Gallery</h1>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDomainHelp(true)}
            className="gap-2"
          >
            <HelpCircle className="w-4 h-4" />
            Custom Domain
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Upload Section */}
        <section className="mb-12">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold text-foreground mb-2">Upload Your Photos</h2>
              <p className="text-muted-foreground">
                Share your favorite moments with the community
              </p>
            </div>
            <ImageUploadCard />
          </div>
        </section>

        {/* Gallery Section */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">Community Gallery</h2>
            <p className="text-muted-foreground">
              Explore photos shared by our community
            </p>
          </div>
          <GalleryGrid />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 backdrop-blur-sm mt-auto">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          © 2026. Built with love using{' '}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
          >
            caffeine.ai
          </a>
        </div>
      </footer>

      {/* Custom Domain Help Modal */}
      <CustomDomainHelpModal
        open={showDomainHelp}
        onOpenChange={setShowDomainHelp}
      />
    </div>
  );
}

export default App;
