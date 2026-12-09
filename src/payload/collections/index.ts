import type { CollectionConfig } from 'payload';
import { Authors } from './authors';
import { Calculators } from './calculators';
import { CodeLists } from './code-lists';
import { CaseStudies } from './case-studies';
import { Categories } from './categories';
import { Courses, Lessons } from './courses';
import { Documents } from './documents';
import { Events } from './events';
import { Glossary } from './glossary';
import { Holidays } from './holidays';
import { Industries } from './industries';
import { KnowledgeBase } from './knowledge-base';
import { Leads } from './leads';
import { Media } from './media';
import { Newsletters } from './newsletters';
import { Orders } from './orders';
import { Pages } from './pages';
import { Plans } from './plans';
import { Posts } from './posts';
import { PrivateUploads } from './private-uploads';
import { Redirects } from './redirects';
import { Series } from './series';
import { Services } from './services';
import { Subscriptions } from './subscriptions';
import { Testimonials } from './testimonials';
import { AuthAttempts } from './auth-attempts';
import { UserEvents } from './user-events';
import { Users } from './users';

export const collections: CollectionConfig[] = [
  // Content
  Pages,
  Posts,
  Categories,
  Series,
  Services,
  Industries,
  Glossary,
  CaseStudies,
  Testimonials,
  Documents,
  KnowledgeBase,
  Calculators,
  CodeLists,
  Events,
  Media,
  // Academy
  Courses,
  Lessons,
  // People and commerce
  Users,
  Authors,
  Leads,
  PrivateUploads,
  Plans,
  Subscriptions,
  Orders,
  Newsletters,
  UserEvents,
  AuthAttempts,
  // Settings
  Holidays,
  Redirects,
];
