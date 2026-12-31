import { withReview } from '../fields/review';
import { Tasks, TodoStates, UndeliveredMail } from './tasks';
import { withPublicPage } from '../public-page';
import { withEnglish } from '../english';
import { withHistory } from '../history';
import type { CollectionConfig } from 'payload';
import { Authors } from './authors';
import { Calculators } from './calculators';
import { CodeLists } from './code-lists';
import { CaseStudies } from './case-studies';
import { Categories } from './categories';
import { Courses, CourseModules, Lessons } from './academy/courses';
import { Certificates, LessonQuestions } from './academy/certificates';
import { Invoices } from './academy/invoices';
import { BankAccounts, PaymentImports, Payments } from './academy/banking';
import { Passkeys, WebauthnChallenges } from './passkeys';
import { SettingsChanges } from './settings-changes';
import { Connections } from './connections';
import { CourseSeats, Enrolments, LessonProgress, LiveSessions } from './academy/enrolments';
import { AcademyFiles, CertificateFiles, ProctorRecordings, RecordingViews } from './academy/files';
import { LessonVideos } from './academy/videos';
import { TestAttempts, Tests } from './academy/tests';
import {
  Cases,
  CourseSurveys,
  FollowUps,
  LegalSources,
  Objectives,
  Questions,
} from './academy/method';
import { Documents } from './documents';
import { Events } from './events';
import { Glossary } from './glossary';
import { Holidays } from './holidays';
import { Industries } from './industries';
import { KnowledgeBase } from './knowledge-base';
import { GuidedForms } from './guided-forms';
import { Leads } from './leads';
import { Media } from './media';
import { Newsletters } from './newsletters';
import { Orders } from './orders';
import { Pages } from './pages';
import { AddOns, Bundles, Limits, Modules, Plans, Products } from './catalogue';
import { Prices } from './prices';
import { Posts } from './posts';
import { PrivateUploads } from './private-uploads';
import { Redirects } from './redirects';
import { Instructors } from './academy/instructors';
import { AllowedSigners } from './academy/signers';
import { SearchQuestions } from './search-questions';
import { FormAliases } from './form-aliases';
import { SearchPins, SearchQueries, SearchSynonyms } from './search-synonyms';
import { DocumentUses } from './document-uses';
import { ProgramFiles, Programs, Releases, ProgramWaitlist } from './programs';
import { ServicePriceGroups, ServicePrices } from './service-prices';
import { Series } from './series';
import { Services } from './services';
import { PlanSeats, Subscriptions } from './subscriptions';
import { Testimonials } from './testimonials';
import { AuthAttempts } from './auth-attempts';
import { UserEvents } from './user-events';
import { Users } from './users';
import { Withdrawals } from './withdrawals';
import { Complaints } from './complaints';
import { FirmDocuments } from './firm-documents';
import { LegalTexts } from './legal-texts';

const all: CollectionConfig[] = [
  // What is sold, and for how much
  Products,
  Plans,
  Modules,
  Bundles,
  Limits,
  AddOns,
  ServicePriceGroups,
  ServicePrices,
  Prices,
  // Content
  Pages,
  Posts,
  Categories,
  Series,
  Programs,
  Releases,
  ProgramFiles,
  ProgramWaitlist,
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
  // Akademija
  Courses,
  CourseModules,
  Lessons,
  Objectives,
  Questions,
  Cases,
  LegalSources,
  LiveSessions,
  Tests,
  TestAttempts,
  Enrolments,
  LessonProgress,
  CourseSeats,
  FollowUps,
  CourseSurveys,
  Certificates,
  Invoices,
  BankAccounts,
  Payments,
  PaymentImports,
  Passkeys,
  WebauthnChallenges,
  SettingsChanges,
  Connections,
  LessonQuestions,
  LessonVideos,
  AcademyFiles,
  CertificateFiles,
  ProctorRecordings,
  RecordingViews,
  // People and commerce
  Users,
  Authors,
  Leads,
  GuidedForms,
  PrivateUploads,
  Subscriptions,
  PlanSeats,
  Orders,
  Withdrawals,
  Complaints,
  // Dokumenta firme
  LegalTexts,
  FirmDocuments,
  Newsletters,
  UserEvents,
  AuthAttempts,
  // Za uraditi
  Tasks,
  UndeliveredMail,
  TodoStates,
  // Settings
  Holidays,
  Redirects,
  AllowedSigners,
  Instructors,
  SearchQuestions,
  SearchSynonyms,
  FormAliases,
  SearchQueries,
  SearchPins,
  DocumentUses,
];

export const collections = all
  .map(withReview)
  .map(withPublicPage)
  .map(withEnglish)
  .map(withHistory);
