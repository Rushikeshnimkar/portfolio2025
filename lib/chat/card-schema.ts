import { z } from "zod";
const project = z.object({ title: z.string(), description: z.string(), technologies: z.array(z.string()), link: z.string().optional(), image: z.string().optional() });
const step = z.object({ step: z.number(), title: z.string(), desc: z.string() });
const record = z.object({ title: z.string(), description: z.string(), institution: z.string().optional(), period: z.string().optional() });
export const cardSchema = z.discriminatedUnion("type", [
    z.object({ type: z.literal("skills"), data: z.array(z.object({ name: z.string(), category: z.string() })) }),
    z.object({ type: z.literal("projects"), data: z.array(project) }),
    z.object({ type: z.literal("experience"), data: z.array(z.object({ title: z.string(), company: z.string(), period: z.string(), description: z.string() })) }),
    z.object({ type: z.literal("education"), data: z.array(record) }), z.object({ type: z.literal("awards"), data: z.array(record) }),
    z.object({ type: z.literal("contact"), data: z.object({ email: z.string().email().optional(), phone: z.string().optional(), location: z.string().optional(), linkedin: z.string().url().optional(), github: z.string().url().optional(), discord: z.string().url().optional() }) }),
    z.object({ type: z.literal("links"), data: z.array(z.object({ title: z.string(), url: z.string(), description: z.string().optional() })) }),
    z.object({ type: z.literal("fleeman_project"), data: z.array(project.extend({ link: z.string(), hubs: z.string(), overview: z.string(), bookingFlow: z.array(step), staffWorkflow: z.array(step), adminWorkflow: z.array(step) })) }),
]);
export type StructuredContent = z.infer<typeof cardSchema>;
