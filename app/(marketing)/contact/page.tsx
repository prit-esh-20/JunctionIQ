"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Mail, MapPin, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { trafficService } from "@/services/traffic-service";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  organization: z.string().optional(),
  topic: z.string().min(2, "Please choose a topic."),
  message: z.string().min(10, "Please share at least 10 characters about your inquiry."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { pushToast } = useToast();
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      topic: "Prototype Evaluation",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const res = await trafficService.submitContact({
        name: values.name,
        email: values.email,
        organization: values.organization || "",
        topic: values.topic,
        message: values.message,
      });
      setSubmittedNotice(res.message);
      pushToast({
        variant: "success",
        title: "Inquiry submitted",
        description: res.message,
      });
      reset({ name: "", email: "", organization: "", topic: "Prototype Evaluation", message: "" });
    } catch {
      pushToast({
        variant: "danger",
        title: "Submission failed",
        description: "Unable to record your inquiry right now. Please try again.",
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Badge variant="blue">Contact</Badge>
          <h1 className="mt-3 text-[clamp(2rem,3.5vw,2.8rem)] leading-tight font-extrabold tracking-tight text-[#25283A]">
            Connect with the JunctionIQ Team.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#686B7D]">
            Questions about the computer vision pipeline, SUMO simulation integration, or adaptive signal safety bounds? Send us a note.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-[#DADBE8] bg-white p-4">
              <Mail className="mt-0.5 h-5 w-5 text-[#719DD6]" />
              <div>
                <p className="text-sm font-bold text-[#25283A]">Prototype Contact Email</p>
                <p className="text-sm text-[#686B7D]">hello@junctioniq.example</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-[#DADBE8] bg-white p-4">
              <MapPin className="mt-0.5 h-5 w-5 text-[#F5B69E]" />
              <div>
                <p className="text-sm font-bold text-[#25283A]">Development Workspace</p>
                <p className="text-sm text-[#686B7D]">Urban Mobility &amp; Vision Prototype Lab</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="rounded-3xl border border-[#DADBE8] bg-white p-6 shadow-xs sm:p-8"
            noValidate
          >
            <h2 className="text-xl font-bold text-[#25283A]">Send a Message</h2>
            <p className="mt-1 text-sm text-[#686B7D]">
              Inquiries are stored in the FastAPI backend when running, or validated locally in demo mode.
            </p>

            {submittedNotice && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#3C9B75]/40 bg-[#3C9B75]/10 p-4 text-sm text-[#276B50]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submittedNotice}</span>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                placeholder="Aarav Mehta"
                error={errors.name?.message}
                {...register("name")}
              />
              <Input
                label="Email Address"
                type="email"
                required
                placeholder="you@organization.org"
                error={errors.email?.message}
                {...register("email")}
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                label="Organization (Optional)"
                placeholder="University / Mobility Lab"
                error={errors.organization?.message}
                {...register("organization")}
              />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-topic" className="text-sm font-semibold text-[#25283A]">
                  Topic <span className="text-[#D85C65]">*</span>
                </label>
                <select
                  id="contact-topic"
                  className="h-11 rounded-xl border border-[#DADBE8] bg-white px-3.5 text-[15px] text-[#25283A]"
                  {...register("topic")}
                >
                  <option value="Prototype Evaluation">Prototype Evaluation</option>
                  <option value="Computer Vision & YOLO">Computer Vision &amp; YOLO</option>
                  <option value="ESP32 & MQTT Integration">ESP32 &amp; MQTT Integration</option>
                  <option value="SUMO Simulation">SUMO Simulation</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-1.5">
              <label htmlFor="contact-message" className="text-sm font-semibold text-[#25283A]">
                Message <span className="text-[#D85C65]">*</span>
              </label>
              <textarea
                id="contact-message"
                rows={4}
                placeholder="Describe what you are evaluating or building..."
                className="w-full rounded-xl border border-[#DADBE8] bg-white p-3.5 text-[15px] text-[#25283A] placeholder:text-[#9294A5] focus:border-[#719DD6]"
                {...register("message")}
              />
              {errors.message && (
                <p role="alert" className="text-xs font-medium text-[#D85C65]">
                  {errors.message.message}
                </p>
              )}
            </div>

            <div className="mt-6">
              <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting}>
                <Send className="h-4 w-4" />
                Submit Inquiry
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
