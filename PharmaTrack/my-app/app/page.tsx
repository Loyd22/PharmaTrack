import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <main className="container mx-auto px-4 py-16 md:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
            PharmaTrack
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-xl text-gray-600 dark:text-gray-300">
            Intelligent Pharmacy Inventory Management System
          </p>
          
          <div className="mb-12 space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/login">
              <Button size="lg" className="px-8 text-base">
                Get Started
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="lg" className="px-8 text-base">
                Create Account
              </Button>
            </Link>
          </div>
          
          <div className="grid gap-8 pt-12 md:grid-cols-3">
            <FeatureCard 
              title="Smart Inventory"
              description="Track and manage your pharmacy inventory with real-time updates and automated alerts."
              icon="📊"
            />
            <FeatureCard 
              title="Expiry Monitoring"
              description="Get notified before medicines expire and optimize your stock levels."
              icon="⏰"
            />
            <FeatureCard 
              title="AI-Powered Insights"
              description="Predict demand and optimize stock levels with our advanced analytics."
              icon="🤖"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ title, description, icon }: { title: string; description: string; icon: string }) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-lg transition-all hover:shadow-xl dark:bg-gray-800">
      <div className="mb-4 text-4xl">{icon}</div>
      <h3 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
      <p className="text-gray-600 dark:text-gray-300">{description}</p>
    </div>
  );
}
