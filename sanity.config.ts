import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { PilotEvidenceTool } from './src/sanity/tools/PilotEvidenceTool';
import { schemaTypes } from './src/sanity/schemaTypes';

export default defineConfig({
  name: 'default',
  title: 'Apex Vault',
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  basePath: '/studio',
  plugins: [structureTool(), visionTool()],
  tools: process.env.NEXT_PUBLIC_APEX_PILOT_STUDIO_REVIEW === '1'
    ? [{name: 'pilot-evidence', title: 'Pilot evidence', component: PilotEvidenceTool}] : [],
  schema: {
    types: schemaTypes,
  },
});
