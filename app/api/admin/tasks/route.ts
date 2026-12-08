
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createTask, getTasks, setTaskStatus, softDeleteTask } from '@/lib/server/data/tasks';

const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(80),
  rewardXLM: z.number().finite().min(0).max(100_000),
  proofType: z.enum(['self-report', 'photo']).optional(),
  whyItMatters: z.string().max(2_000).optional(),
  steps: z.array(z.object({
    title: z.string().trim().min(1).max(120),
    description: z.string().max(1_000).optional(),
  })).max(30).optional(),
  isTraditional: z.boolean().optional(),
  culture: z.string().max(120).optional(),
});
const updateTaskSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['active', 'inactive']),
});

export async function GET() {
  const tasks = await getTasks();
  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'A valid JSON body is required' }, { status: 400 });
  }

  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid task details', issues: parsed.error.issues }, { status: 400 });
  }

  const task = await createTask(parsed.data);
  return NextResponse.json(task, { status: 201 });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  const deleted = await softDeleteTask(id);
  if (!deleted) return NextResponse.json({ error: 'Task not found' }, { status: 404 });

  return NextResponse.json({ success: true, id });
}

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'A valid JSON body is required' }, { status: 400 });
  }

  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid task update' }, { status: 400 });
  }

  const task = await setTaskStatus(parsed.data.id, parsed.data.status);
  if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  return NextResponse.json(task);
}
