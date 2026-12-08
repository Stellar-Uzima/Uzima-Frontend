"use client";

import React, { useState, useEffect } from "react";
import { useForm, FormProvider, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  ClipboardList,
  Coins,
  Eye,
  ChevronRight,
  ChevronLeft,
  WifiOff,
  Wifi,
  Camera,
  X,
} from "lucide-react";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { logError } from "@/lib/error-logger";

const taskSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Please provide a more detailed description"),
  category: z.string().min(1, "Category is required"),
  proofType: z.enum(["photo", "self-report"]),
  evidencePhoto: z.string().optional(),
  xlmReward: z
    .number()
    .min(1, "Reward must be at least 1 XLM")
    .max(500, "Maximum limit is 500 XLM"),
  languages: z.string().min(1, "Specify at least one language"),
  references: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

export default function ContributeTaskPage() {
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const { isOnline, queueTask, pendingCount } = useOfflineSync();

  const methods = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      category: "",
      proofType: "photo",
      evidencePhoto: "",
      xlmReward: 5,
      languages: "English",
      references: "",
    },
  });

  const {
    formState: { errors },
  } = methods;

  useEffect(() => {
    const savedDraft = localStorage.getItem("uzima_task_draft");
    if (savedDraft) methods.reset(JSON.parse(savedDraft));
  }, [methods]);

  useEffect(() => {
    const subscription = methods.watch((value) => {
      localStorage.setItem("uzima_task_draft", JSON.stringify(value));
    });
    return () => subscription.unsubscribe();
  }, [methods.watch]);

  // Client-side image compression handler
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressing(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        // Compress to JPEG with 0.7 quality to keep IndexedDB footprint minimal
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.7);
        methods.setValue("evidencePhoto", compressedDataUrl, { shouldValidate: true });
        setCompressing(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    methods.setValue("evidencePhoto", "", { shouldValidate: true });
  };

  const onSubmit = async (data: TaskFormData) => {
    if (isOnline) {
      setSubmitError(
        "Task submission is not connected to a backend yet. Your task was not sent; its draft remains saved on this device.",
      );
      return;
    }

    try {
      await queueTask(data);
      localStorage.removeItem("uzima_task_draft");
      setSubmitError(null);
      setIsSubmitted(true);
    } catch (error) {
      logError(
        error instanceof Error ? error : new Error("Unable to save task locally"),
        { componentName: "ContributeTaskPage" },
      );
      setSubmitError(
        "This task could not be saved on this device. Your draft has been kept; please try again.",
      );
    }
  };

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] animate-in fade-in zoom-in duration-500">
        <div className="bg-green-100 p-4 rounded-full mb-6">
          <CheckCircle2 className="w-16 h-16 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold mb-2">Saved on this device</h2>
        <p className="text-muted-foreground text-center max-w-sm mb-8">
          This task has not been submitted for review and is not eligible for
          XLM rewards yet. It is stored in this browser until the task
          submission backend is connected.
        </p>
        <Button
          onClick={() => {
            setIsSubmitted(false);
            setSubmitError(null);
            methods.reset();
            setStep(1);
          }}
          size="lg"
        >
          Submit Another Task
        </Button>
      </div>
    );
  }

  const steps = [
    { id: 1, label: "Details", icon: ClipboardList },
    { id: 2, label: "Rewards", icon: Coins },
    { id: 3, label: "Review", icon: Eye },
  ];

  const currentPhoto = methods.watch("evidencePhoto");

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      {/* Online/Offline Status Indicator */}
      {!isOnline && (
        <div className="mb-6 p-4 bg-[#F0C050]/20 border border-[#F0C050] rounded-lg flex items-center gap-3">
          <WifiOff className="w-5 h-5 text-[#B88A20]" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#1A1A1A]">
              You&apos;re currently offline
            </p>
            <p className="text-xs text-muted-foreground">
              Your task will be saved locally and synced when you reconnect
            </p>
          </div>
        </div>
      )}

      {pendingCount > 0 && isOnline && (
        <div className="mb-6 p-4 bg-[#5A7A4A]/20 border border-[#5A7A4A] rounded-lg flex items-center gap-3">
          <Wifi className="w-5 h-5 text-[#5A7A4A]" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#1A1A1A]">
              Syncing {pendingCount} pending {pendingCount === 1 ? 'task' : 'tasks'}...
            </p>
          </div>
        </div>
      )}

      {/* Stepper UI */}
      <div className="flex items-center justify-center mb-12 gap-4 md:gap-12">
        {steps.map((s) => (
          <div key={s.id} className="flex flex-col items-center gap-2">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${step >= s.id ? "bg-primary border-primary text-primary-foreground" : "bg-background border-muted text-muted-foreground"}`}
            >
              <s.icon className="w-5 h-5" />
            </div>
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${step >= s.id ? "text-primary" : "text-muted-foreground"}`}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* FORM SECTION */}
        <div className="lg:col-span-7">
          <FormProvider {...methods}>
            <form
              onSubmit={methods.handleSubmit(onSubmit)}
              className="space-y-8"
            >
              <ErrorMessage
                message={submitError}
                onDismiss={() => setSubmitError(null)}
              />
              {step === 1 && (
                <div className="space-y-6 animate-in slide-in-from-left-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Task Title</Label>
                    <Input
                      id="title"
                      {...methods.register("title")}
                      placeholder="e.g., Post-Natal Nutrition Guide"
                      className={errors.title ? "border-destructive" : ""}
                    />
                    <ErrorMessage
                      message={errors.title?.message}
                      size="sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">
                      Medical Guidelines (Markdown Supported)
                    </Label>
                    <Textarea
                      id="description"
                      {...methods.register("description")}
                      className="h-48 resize-none"
                      placeholder="Provide clear, actionable health steps..."
                    />
                    <ErrorMessage
                      message={errors.description?.message}
                      size="sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Input
                        {...methods.register("category")}
                        placeholder="e.g., Maternal Health"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Proof Verification</Label>
                      <Controller
                        name="proofType"
                        control={methods.control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                          >
                            <option value="photo">Photo Evidence</option>
                            <option value="self-report">Self-Report Log</option>
                          </select>
                        )}
                      />
                    </div>
                  </div>

                  {/* Evidence Photo Attachment Section */}
                  <div className="space-y-2 pt-2">
                    <Label>Evidence Photo / Camera Capture</Label>
                    {!currentPhoto ? (
                      <div className="flex items-center justify-center w-full">
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/30 hover:bg-muted/50 transition">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Camera className="w-8 h-8 mb-2 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground font-medium">
                              Click to upload or take photo
                            </p>
                            <p className="text-xs text-muted-foreground/70">
                              PNG, JPG or WEBP (Compressed client-side)
                            </p>
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={handlePhotoUpload}
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="relative inline-block mt-2">
                        <img
                          src={currentPhoto}
                          alt="Evidence Preview"
                          className="h-28 w-auto rounded-lg border object-cover shadow-sm"
                        />
                        <button
                          type="button"
                          onClick={removePhoto}
                          className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 shadow hover:bg-destructive/90 transition"
                          title="Remove photo"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    {compressing && (
                      <p className="text-xs text-primary animate-pulse">Compressing image...</p>
                    )}
                  </div>

                  <Button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full group"
                    disabled={
                      !methods.getValues("title") ||
                      !methods.getValues("description")
                    }
                  >
                    Next: Reward & Languages{" "}
                    <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6 animate-in slide-in-from-right-4">
                  <div className="space-y-4">
                    <Label>Proposed Stellar XLM Reward Amount</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {[5, 10, 20, 50].map((val) => (
                        <Button
                          key={val}
                          type="button"
                          variant={
                            methods.watch("xlmReward") === val
                              ? "default"
                              : "outline"
                          }
                          onClick={() =>
                            methods.setValue("xlmReward", val, {
                              shouldValidate: true,
                            })
                          }
                        >
                          {val} XLM
                        </Button>
                      ))}
                    </div>
                    <div className="relative">
                      <Input
                        type="number"
                        {...methods.register("xlmReward", {
                          valueAsNumber: true,
                        })}
                        className="pl-12"
                      />
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">
                        XLM
                      </span>
                    </div>
                    <ErrorMessage
                      message={errors.xlmReward?.message}
                      size="sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Supported Languages</Label>
                    <Input
                      {...methods.register("languages")}
                      placeholder="English, Swahili, French..."
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setStep(1)}
                      className="flex-1"
                    >
                      <ChevronLeft className="mr-2 w-4 h-4" /> Back
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex-1"
                      disabled={!!errors.xlmReward}
                    >
                      Review Submission
                    </Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6 animate-in zoom-in-95">
                  <div className="bg-muted/50 p-6 rounded-lg border">
                    <h4 className="font-bold mb-2">Declaration</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      By submitting this task, you certify that the medical
                      information provided is accurate and adheres to Uzima
                      health standards. Tasks found providing harmful advice
                      will lead to account suspension.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setStep(2)}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-green-600 hover:bg-green-700 shadow-lg shadow-green-900/20"
                    >
                      Confirm & Submit
                    </Button>
                  </div>
                </div>
              )}
            </form>
          </FormProvider>
        </div>

        {/* PREVIEW SECTION */}
        <div className="lg:col-span-5 sticky top-8">
          <div className="flex items-center gap-2 mb-4 text-primary font-semibold">
            <Eye className="w-4 h-4" /> <span>Live Preview</span>
          </div>
          <Card className="overflow-hidden border-2 border-primary/10 shadow-2xl transition-all">
            <div className="aspect-video bg-muted relative flex items-center justify-center group">
              {currentPhoto ? (
                <img
                  src={currentPhoto}
                  alt="Task Cover Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                  <Badge className="absolute top-4 left-4 bg-primary/90 uppercase tracking-widest">
                    {methods.watch("category") || "Category"}
                  </Badge>
                  <span className="text-white font-medium z-10 opacity-60 group-hover:opacity-100 transition-opacity underline cursor-default">
                    Upload Task Cover Image
                  </span>
                </>
              )}
            </div>
            <CardHeader className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-muted-foreground uppercase">
                  {methods.watch("proofType")} verification
                </span>
                <Badge
                  variant="outline"
                  className="text-green-600 border-green-200 bg-green-50 font-mono font-bold"
                >
                  {methods.watch("xlmReward")} XLM
                </Badge>
              </div>
              <CardTitle className="text-2xl line-clamp-1">
                {methods.watch("title") || "Untitled Task"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-4 leading-relaxed h-20">
                {methods.watch("description") ||
                  "Your task details will appear here as you type..."}
              </p>
            </CardContent>
            <CardFooter className="border-t bg-muted/30 py-3 flex justify-between">
              <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-tighter">
                Availability: {methods.watch("languages")}
              </span>
              <span className="text-[10px] font-bold uppercase text-primary">
                Stellar-Uzima Verified
              </span>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}