"use client";

import React, { Suspense } from "react";
import Navigation from "@/components/navigation";
import DailyProgressCard from "@/components/dashboard/DailyProgressCard";
import { EarningsChartLoader } from "@/components/dashboard/EarningsChartLoader";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ProductTour } from "@/components/onboarding/ProductTour";

export default function DashboardPage() {
  return (
    <ErrorBoundary componentName="DashboardPage" variant="page">
      <div className="min-h-screen bg-gray-50 flex flex-col pt-20">
        <Navigation />

        <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
          <div className="max-w-4xl mx-auto space-y-8">
            <div data-tour="dashboard-overview">
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-500 mt-2">
                Sample dashboard data — live account metrics are not connected
                in this build.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <DailyProgressCard
                completedToday={3}
                totalTasks={5}
                xlmEarned={12}
                streak={4}
              />
              <EarningsChartLoader />
            </div>
          </div>
        </main>
      </div>

      <Suspense fallback={null}>
        <ProductTour />
      </Suspense>
    </ErrorBoundary>
  );
}
