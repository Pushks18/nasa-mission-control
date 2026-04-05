import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const missions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/missions' }),
  schema: z.object({
    program: z.string(),
    name: z.string(),
    years: z.string(),
    status: z.enum(['completed', 'active', 'planned']),
    crewedFlights: z.number(),
    totalAstronauts: z.number(),
    totalFlightTime: z.string(),
    objectives: z.array(z.string()),
    featured: z.boolean().default(false),
  }),
});

const astronauts = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/astronauts' }),
  schema: z.object({
    name: z.object({ first: z.string(), last: z.string() }),
    born: z.string(),
    nationality: z.string(),
    status: z.enum(['active', 'retired', 'deceased']),
    programs: z.array(z.string()),
    missions: z.array(z.string()),
    role: z.string(),
    achievement: z.string(),
    bio: z.string(),
    evaTime: z.string().optional(),
    photo: z.string().optional(),
  }),
});

const vehicles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/vehicles' }),
  schema: z.object({
    name: z.string(),
    manufacturer: z.string(),
    era: z.string(),
    height: z.string(),
    mass: z.string(),
    thrust: z.string(),
    crewCapacity: z.number(),
    missionType: z.string(),
    firstFlight: z.string(),
    status: z.enum(['retired', 'active', 'development']),
  }),
});

const equations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/equations' }),
  schema: z.object({
    name: z.string(),
    equation: z.string(),
    discoverer: z.string(),
    year: z.number(),
    field: z.string(),
    spaceApplication: z.string(),
    interactive: z.boolean().default(false),
  }),
});

const science = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/science' }),
  schema: z.object({
    title: z.string(),
    category: z.string(),
    relatedEquations: z.array(z.string()).default([]),
    interactive: z.boolean().default(false),
  }),
});

const timeline = defineCollection({
  loader: file('./src/content/timeline/events.json'),
  schema: z.object({
    date: z.string(),
    era: z.string(),
    title: z.string(),
    description: z.string(),
    significance: z.string(),
  }),
});

const artemisRoadmap = defineCollection({
  loader: file('./src/content/future/artemis-roadmap.json'),
  schema: z.object({
    mission: z.string(),
    status: z.string(),
    date: z.string(),
    description: z.string(),
    milestone: z.string(),
  }),
});

const inhabitationRoadmap = defineCollection({
  loader: file('./src/content/future/inhabitation-roadmap.json'),
  schema: z.object({
    stage: z.number(),
    name: z.string(),
    status: z.string(),
    location: z.string(),
    timeline: z.string(),
    description: z.string(),
    technology: z.string(),
    challenges: z.string(),
    nextStep: z.string(),
  }),
});

export const collections = {
  missions,
  astronauts,
  vehicles,
  equations,
  science,
  timeline,
  artemisRoadmap,
  inhabitationRoadmap,
};
