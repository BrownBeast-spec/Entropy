import { BackgroundComponent, ZoopBackgroundComponent } from "@/components/ui/background-components";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function BackgroundDemo() {
  return (
    <div className="space-y-8">
      {/* Demo 1: Original Yellow Glow Background */}
      <BackgroundComponent>
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl font-bold text-foreground mb-6">
              Welcome to Entropy
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              AI-Powered Drug Research Platform with soft yellow ambient glow
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Get Started
              </Button>
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </div>
          </div>

          {/* Sample Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-16 max-w-6xl mx-auto">
            <Card className="p-6 bg-card/90 backdrop-blur-sm">
              <h3 className="font-semibold text-lg mb-2">DrugBank Integration</h3>
              <p className="text-muted-foreground text-sm">
                Access comprehensive pharmaceutical data with advanced search capabilities
              </p>
            </Card>
            <Card className="p-6 bg-card/90 backdrop-blur-sm">
              <h3 className="font-semibold text-lg mb-2">Clinical Trials</h3>
              <p className="text-muted-foreground text-sm">
                Real-time data from ClinicalTrials.gov and research databases
              </p>
            </Card>
            <Card className="p-6 bg-card/90 backdrop-blur-sm">
              <h3 className="font-semibold text-lg mb-2">AI Analysis</h3>
              <p className="text-muted-foreground text-sm">
                12-stage comprehensive pharmaceutical research framework
              </p>
            </Card>
          </div>
        </div>
      </BackgroundComponent>

      {/* Demo 2: Zoop Money Styled Background */}
      <ZoopBackgroundComponent>
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl font-bold text-foreground mb-6">
              Zoop Money Styling
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Professional blue accent with Zoop Money design system
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg">
                Start Research
              </Button>
              <Button size="lg" variant="secondary">
                View Reports
              </Button>
            </div>
          </div>
        </div>
      </ZoopBackgroundComponent>
    </div>
  );
}
