import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // TODO: Replace with actual database call
    // const projects = await db.projects.findMany({
    //   where: { userId: session.user.id },
    //   include: { repository: true, messages: true },
    // });

    // Return empty array for now - backend will handle the actual data
    return NextResponse.json([]);
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    // TODO: Replace with actual database call
    // const project = await db.projects.create({
    //   data: {
    //     name,
    //     description,
    //     userId: session.user.id,
    //     repository: {
    //       create: {
    //         name: name.toLowerCase().replace(/\s+/g, '-'),
    //         owner: session.user.name || 'user',
    //         isPrivate: false,
    //         language: 'TypeScript',
    //         files: [],
    //       },
    //     },
    //   },
    //   include: { repository: true },
    // });

    // Return placeholder response - backend will handle the actual creation
    return NextResponse.json({ message: 'Project created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}