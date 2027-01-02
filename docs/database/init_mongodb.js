// ASSETIFY — MongoDB Initialization Script (MongoDB 7.x / 8.x & Atlas)
// Usage: mongosh "$MONGODB_URI" database/init_mongodb.js
// Idempotent: safe to run multiple times against a fresh or existing database.

const targetDb = db.getSiblingDB("assetify");

function ensureCollection(name, options = {}) {
  const exists = targetDb.getCollectionNames().includes(name);
  if (!exists) {
    targetDb.createCollection(name, options);
    print(`[created] ${name}`);
  } else {
    print(`[exists]  ${name}`);
  }
}

// ---------------------------------------------------------------------------
// 1. Time Series Collections (6)
// ---------------------------------------------------------------------------
ensureCollection("fx_rates", {
  timeseries: { timeField: "observedAt", metaField: "meta", granularity: "hours" }
});
ensureCollection("local_insight_timeseries", {
  timeseries: { timeField: "periodDate", metaField: "meta", granularity: "hours" }
});
ensureCollection("sandbox_asset_prices", {
  timeseries: { timeField: "priceDate", metaField: "meta", granularity: "hours" }
});
ensureCollection("asset_health_scores", {
  timeseries: { timeField: "recordedAt", metaField: "userId", granularity: "hours" }
});
ensureCollection("product_nav_history", {
  timeseries: { timeField: "navDate", metaField: "meta", granularity: "hours" }
});
ensureCollection("market_feed_snapshots", {
  timeseries: { timeField: "observedAt", metaField: "meta", granularity: "minutes" }
});

// ---------------------------------------------------------------------------
// 2. Collections with Critical $jsonSchema Validators
// ---------------------------------------------------------------------------
ensureCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["fullName", "email", "passwordHash", "role", "status", "createdAt"],
      properties: {
        role: { enum: ["learner", "content_editor", "admin", "mentor"] },
        status: { enum: ["pending_verification", "active", "suspended", "deleted"] },
        gamification: {
          bsonType: "object",
          properties: {
            xpTotal: { bsonType: "int", minimum: 0 },
            currentLevel: { enum: ["rookie", "analyst", "strategist", "master"] },
            streakDays: { bsonType: "int", minimum: 0 },
            streakFreezesLeft: { bsonType: "int", minimum: 0 }
          }
        }
      }
    }
  },
  validationLevel: "strict"
});

ensureCollection("sandbox_portfolios", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "seededCashInr", "availableCashInr", "totalFeesInr"],
      properties: {
        seededCashInr: { bsonType: "decimal", minimum: NumberDecimal("0.00") },
        availableCashInr: { bsonType: "decimal", minimum: NumberDecimal("0.00") },
        totalFeesInr: { bsonType: "decimal", minimum: NumberDecimal("0.00") },
        diversificationScore: { bsonType: "int", minimum: 0, maximum: 100 }
      }
    }
  },
  validationLevel: "strict"
});

ensureCollection("vault_documents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["ownerUserId", "category", "displayName", "mimeType", "defaultVisibility", "encryptionKeyId"],
      properties: {
        category: { enum: ["title_and_drafts", "income_and_loan", "identity_and_kyc", "other"] },
        defaultVisibility: { enum: ["private_owner_only", "shared_group"] }
      }
    }
  },
  validationLevel: "strict"
});

ensureCollection("deal_checks", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "assetClass", "title", "askingPriceInr", "status"],
      properties: {
        askingPriceInr: { bsonType: "decimal", exclusiveMinimum: true, minimum: NumberDecimal("0") },
        status: { enum: ["draft", "processing", "completed", "low_confidence", "data_unavailable", "archived"] },
        readinessVerdict: { enum: ["go", "wait", "walk_away", null] },
        confidenceScore: { bsonType: ["int", "null"], minimum: 0, maximum: 100 }
      }
    }
  },
  validationLevel: "strict"
});

ensureCollection("xp_ledger", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "amount", "sourceType", "idempotencyKey", "createdAt"],
      properties: {
        amount: { bsonType: "int", not: { enum: [0] } },
        sourceType: {
          enum: [
            "lesson", "quiz", "spaced_repetition", "sandbox_scenario",
            "negotiation", "dd_simulator", "challenge", "badge", "streak", "assessment"
          ]
        }
      }
    }
  },
  validationLevel: "strict"
});

ensureCollection("audit_logs", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["actionCode", "entityType", "entityId", "summary", "rowHash", "createdAt"],
      properties: {
        actorRole: { enum: ["learner", "content_editor", "admin", "mentor", null] }
      }
    }
  },
  validationLevel: "strict"
});

// ---------------------------------------------------------------------------
// 3. Indexes — All 13 Domains
// ---------------------------------------------------------------------------

// Domain 1: Time Series secondary query indexes
targetDb.fx_rates.createIndex({ "meta.baseCurrency": 1, "meta.quoteCurrency": 1, observedAt: -1 });
targetDb.local_insight_timeseries.createIndex({ "meta.cityId": 1, "meta.metricKey": 1, periodDate: -1 });
targetDb.sandbox_asset_prices.createIndex({ "meta.assetId": 1, priceDate: -1 });
targetDb.asset_health_scores.createIndex({ userId: 1, recordedAt: -1 });
targetDb.product_nav_history.createIndex({ "meta.productId": 1, "meta.planType": 1, navDate: -1 });
targetDb.market_feed_snapshots.createIndex({ "meta.feedKey": 1, observedAt: -1 });

// Domain 1: Reference, Geography, FX & Sync Tracking
targetDb.asset_classes.createIndex({ code: 1 }, { unique: true });
targetDb.asset_classes.createIndex({ sortOrder: 1 });
targetDb.cities.createIndex({ code: 1 }, { unique: true });
targetDb.cities.createIndex({ isCurated: 1, name: 1 });
targetDb.cities.createIndex({ "microMarkets.microMarketId": 1 });
targetDb.cities.createIndex({ "microMarkets.pinCode": 1 });
targetDb.data_sources.createIndex({ code: 1 }, { unique: true });
targetDb.data_sources.createIndex({ status: 1, isEnabled: 1, lastSyncedAt: 1 });
targetDb.data_sync_runs.createIndex({ sourceId: 1, startedAt: -1 });
targetDb.data_sync_runs.createIndex({ jobKey: 1, startedAt: -1 });
targetDb.data_sync_runs.createIndex({ status: 1, startedAt: -1 });
targetDb.local_insight_metrics.createIndex({ cityId: 1, assetClass: 1, metricKey: 1, effectiveDate: -1 });
targetDb.local_insight_metrics.createIndex(
  { "externalRef.provider": 1, "externalRef.externalId": 1 },
  { unique: true, sparse: true }
);

// Domain 2: Identity, Auth, Billing & Roadmap
targetDb.users.createIndex({ email: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
targetDb.users.createIndex({ passportCode: 1 }, { unique: true, sparse: true });
targetDb.users.createIndex({ role: 1, status: 1 });
targetDb.users.createIndex({ "gamification.xpTotal": -1 });
targetDb.user_sessions.createIndex({ tokenHash: 1 }, { unique: true });
targetDb.user_sessions.createIndex({ userId: 1, revokedAt: 1 });
targetDb.user_sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
targetDb.auth_verification_tokens.createIndex({ userId: 1, purpose: 1, consumedAt: 1 });
targetDb.auth_verification_tokens.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
targetDb.user_consents.createIndex({ userId: 1, consentType: 1, grantedAt: -1 });
targetDb.subscription_plans.createIndex({ code: 1 }, { unique: true });
targetDb.user_subscriptions.createIndex({ userId: 1, status: 1 });
targetDb.user_subscriptions.createIndex({ providerSubscriptionId: 1 }, { sparse: true });
targetDb.user_subscriptions.createIndex({ currentPeriodEnd: 1 });
targetDb.learning_roadmaps.createIndex({ userId: 1, status: 1, updatedAt: -1 });

// Domain 3: Learning, Voice, Offline & AR/VR
targetDb.concepts.createIndex({ code: 1 }, { unique: true });
targetDb.concepts.createIndex({ assetClass: 1 });
targetDb.courses.createIndex({ slug: 1 }, { unique: true });
targetDb.courses.createIndex({ status: 1, assetClass: 1, level: 1 });
targetDb.lessons.createIndex({ courseId: 1, slug: 1 }, { unique: true });
targetDb.lessons.createIndex({ courseId: 1, sortOrder: 1 });
targetDb.quizzes.createIndex({ lessonId: 1 });
targetDb.quizzes.createIndex({ courseId: 1, quizType: 1 });
targetDb.enrollments.createIndex({ userId: 1, courseId: 1 }, { unique: true });
targetDb.enrollments.createIndex({ userId: 1, status: 1 });
targetDb.lesson_progress.createIndex({ userId: 1, lessonId: 1 }, { unique: true });
targetDb.lesson_progress.createIndex({ userId: 1, courseId: 1 });
targetDb.quiz_attempts.createIndex({ userId: 1, quizId: 1, attemptedAt: -1 });
targetDb.quiz_attempts.createIndex({ clientMutationId: 1 }, { unique: true, sparse: true });
targetDb.user_concept_mastery.createIndex({ userId: 1, conceptId: 1 }, { unique: true });
targetDb.user_concept_mastery.createIndex(
  { userId: 1, nextReviewAt: 1 },
  { partialFilterExpression: { status: { $in: ["weak", "needs_review"] } } }
);
targetDb.xp_ledger.createIndex({ idempotencyKey: 1 }, { unique: true });
targetDb.xp_ledger.createIndex({ userId: 1, createdAt: -1 });
targetDb.badges.createIndex({ code: 1 }, { unique: true });
targetDb.challenges.createIndex({ code: 1 }, { unique: true });
targetDb.challenges.createIndex({ isActive: 1, startsAt: 1, endsAt: 1 });
targetDb.challenge_participants.createIndex({ challengeId: 1, userId: 1 }, { unique: true });
targetDb.challenge_participants.createIndex({ userId: 1, status: 1 });
targetDb.leaderboard_snapshots.createIndex({ cohortType: 1, cohortLevel: 1, periodStart: 1, rank: 1 });
targetDb.leaderboard_snapshots.createIndex(
  { cohortType: 1, cohortLevel: 1, periodStart: 1, userId: 1 },
  { unique: true }
);
targetDb.offline_packs.createIndex({ courseId: 1, languageCode: 1, version: 1 }, { unique: true });
targetDb.user_offline_downloads.createIndex({ userId: 1, packId: 1, deviceId: 1 }, { unique: true });
targetDb.sync_queue_conflicts.createIndex({ userId: 1, resolution: 1, offlineUpdatedAt: -1 });
targetDb.voice_queries.createIndex({ userId: 1, createdAt: -1 });
targetDb.ar_vr_sample_properties.createIndex({ isActive: 1, cityId: 1 });

// Domain 4: Certifications & Credentials
targetDb.certification_tracks.createIndex({ code: 1 }, { unique: true });
targetDb.certification_tracks.createIndex({ assetClass: 1, isActive: 1 });
targetDb.assessment_attempts.createIndex({ userId: 1, trackCode: 1, startedAt: -1 });
targetDb.credentials.createIndex({ verificationCode: 1 }, { unique: true });
targetDb.credentials.createIndex({ attemptId: 1 }, { unique: true });
targetDb.credentials.createIndex(
  { userId: 1, trackCode: 1 },
  { unique: true, partialFilterExpression: { status: "valid" } }
);

// Domain 5: Virtual Sandbox & Asset Health Score
targetDb.sandbox_portfolios.createIndex({ userId: 1 }, { unique: true });
targetDb.sandbox_assets.createIndex({ symbol: 1 }, { unique: true });
targetDb.sandbox_assets.createIndex({ assetClass: 1, isActive: 1 });
targetDb.sandbox_assets.createIndex(
  { "externalRef.provider": 1, "externalRef.externalId": 1 },
  { unique: true, sparse: true }
);
targetDb.sandbox_transactions.createIndex({ idempotencyKey: 1 }, { unique: true });
targetDb.sandbox_transactions.createIndex({ portfolioId: 1, executedAt: -1 });
targetDb.shock_scenarios.createIndex({ code: 1 }, { unique: true });
targetDb.shock_scenarios.createIndex({ isActive: 1, sortOrder: 1 });
targetDb.shock_scenario_runs.createIndex({ userId: 1, scenarioId: 1, startedAt: -1 });

// Domain 6: Financial Tools & Product Check
targetDb.financial_tool_definitions.createIndex({ slug: 1 }, { unique: true });
targetDb.financial_tool_definitions.createIndex({ category: 1, isActive: 1 });
targetDb.calculator_runs.createIndex({ userId: 1, toolSlug: 1, createdAt: -1 });
targetDb.financial_products.createIndex({ code: 1 }, { unique: true });
targetDb.financial_products.createIndex(
  { "externalRef.provider": 1, "externalRef.externalId": 1 },
  { unique: true }
);
targetDb.financial_products.createIndex({ "externalRef.isin": 1 }, { sparse: true });
targetDb.financial_products.createIndex({ productType: 1, isActive: 1, name: 1 });
targetDb.financial_products.createIndex({ "syncMeta.freshness": 1 });
targetDb.product_comparisons.createIndex({ userId: 1, createdAt: -1 });

// Domain 7: Deal Check & Due Diligence Simulator
targetDb.deal_checks.createIndex({ userId: 1, assetClass: 1, createdAt: -1 });
targetDb.deal_checks.createIndex({ familyGroupId: 1, updatedAt: -1 });
targetDb.deal_comparisons.createIndex({ userId: 1, createdAt: -1 });
targetDb.dd_simulator_scenarios.createIndex({ code: 1 }, { unique: true });
targetDb.dd_simulator_runs.createIndex({ userId: 1, completedAt: -1 });

// Domain 8: Family, Vault & Purchase Journey
targetDb.family_groups.createIndex({ ownerUserId: 1 });
targetDb.family_groups.createIndex({ "members.userId": 1, "members.status": 1 });
targetDb.family_groups.createIndex({ "members.inviteeEmail": 1 });
targetDb.vault_documents.createIndex({ ownerUserId: 1, isDeleted: 1, createdAt: -1 });
targetDb.vault_documents.createIndex({ "accessGrants.granteeUserId": 1, "accessGrants.revokedAt": 1 });
targetDb.vault_documents.createIndex({ "accessGrants.groupId": 1, "accessGrants.revokedAt": 1 });
targetDb.access_requests.createIndex({ ownerUserId: 1, status: 1, createdAt: -1 });
targetDb.private_notes.createIndex({ ownerUserId: 1, updatedAt: -1 });
targetDb.purchase_journeys.createIndex({ ownerUserId: 1, status: 1 });
targetDb.purchase_journeys.createIndex({ familyGroupId: 1, status: 1 });
targetDb.purchase_journeys.createIndex({ "participants.userId": 1 });
targetDb.purchase_tasks.createIndex({ journeyId: 1, stageNumber: 1, sortOrder: 1 });
targetDb.purchase_tasks.createIndex(
  { status: 1, dueDate: 1 },
  { partialFilterExpression: { status: { $in: ["active", "overdue"] } } }
);
targetDb.purchase_approval_checkpoints.createIndex({ journeyId: 1, status: 1 });
targetDb.purchase_activity_logs.createIndex({ journeyId: 1, createdAt: -1 });

// Domain 9: AI Advisor, RAG, Knowledge Graph, OCR & Negotiation
targetDb.ai_knowledge_documents.createIndex({ status: 1, effectiveDate: -1 });
targetDb.ai_knowledge_documents.createIndex({ regulatoryRuleId: 1 });
targetDb.ai_knowledge_chunks.createIndex({ documentId: 1, chunkIndex: 1 }, { unique: true });
targetDb.ai_conversations.createIndex({ userId: 1, updatedAt: -1 });
targetDb.ai_messages.createIndex({ conversationId: 1, createdAt: 1 });
targetDb.knowledge_graph_nodes.createIndex({ code: 1 }, { unique: true });
targetDb.knowledge_graph_nodes.createIndex({ nodeType: 1, assetClass: 1 });
targetDb.legal_ocr_jobs.createIndex({ userId: 1, createdAt: -1 });
targetDb.legal_ocr_jobs.createIndex(
  { autoPurgeAt: 1 },
  { partialFilterExpression: { status: { $ne: "purged" }, tempStorageKey: { $type: "string" } } }
);
targetDb.negotiation_scenarios.createIndex({ code: 1 }, { unique: true });
targetDb.negotiation_scenarios.createIndex({ assetClass: 1, difficulty: 1, isActive: 1 });
targetDb.negotiation_sessions.createIndex({ userId: 1, scenarioId: 1, startedAt: -1 });

// Domain 10: Behaviour Coach & Journal
targetDb.behavioural_patterns.createIndex({ code: 1 }, { unique: true });
targetDb.user_behaviour_observations.createIndex({ userId: 1, patternCode: 1, observedAt: -1 });
targetDb.behaviour_journal_entries.createIndex({ userId: 1, sourceType: 1, loggedAt: -1 });

// Domain 11: Scam Radar & Regulatory Rules
targetDb.scam_patterns.createIndex({ slug: 1 }, { unique: true });
targetDb.scam_patterns.createIndex({ status: 1, assetClass: 1, riskLevel: 1 });
targetDb.scam_patterns.createIndex({ title: "text", summary: "text" });
targetDb.user_scam_checklist_progress.createIndex({ userId: 1, scamPatternId: 1 }, { unique: true });
targetDb.scam_reports.createIndex({ reportCode: 1 }, { unique: true });
targetDb.scam_reports.createIndex({ verificationStatus: 1, submittedAt: -1 });
targetDb.scam_reports.createIndex({ reporterUserId: 1, submittedAt: -1 });
targetDb.official_verification_portals.createIndex({ code: 1 }, { unique: true });
targetDb.regulatory_rules.createIndex({ ruleCode: 1 }, { unique: true });
targetDb.regulatory_rules.createIndex({ assetClass: 1 });
targetDb.regulatory_rule_versions.createIndex({ ruleId: 1, versionLabel: 1 }, { unique: true });
targetDb.regulatory_rule_versions.createIndex({ workflowStatus: 1, legalStatus: 1, effectiveDate: -1 });

// Domain 12: Community, Case Studies, Mentors & Webinars
targetDb.forum_threads.createIndex({ moderationStatus: 1, assetClass: 1, createdAt: -1 });
targetDb.forum_replies.createIndex({ threadId: 1, createdAt: 1 });
targetDb.content_reports.createIndex({ status: 1, createdAt: -1 });
targetDb.content_reports.createIndex({ targetType: 1, targetId: 1 });
targetDb.peer_case_studies.createIndex({ caseCode: 1 }, { unique: true });
targetDb.peer_case_studies.createIndex({ assetClass: 1, publishedAt: -1 });
targetDb.peer_case_studies.createIndex({ title: "text", summary: "text" });
targetDb.mentors.createIndex({ userId: 1 }, { unique: true });
targetDb.mentors.createIndex({ isActive: 1, isVerified: 1, languages: 1 });
targetDb.mentor_availability_slots.createIndex({ mentorId: 1, isBooked: 1, startsAt: 1 });
targetDb.mentor_bookings.createIndex({ slotId: 1 }, { unique: true });
targetDb.mentor_bookings.createIndex({ learnerUserId: 1, bookedAt: -1 });
targetDb.mentor_bookings.createIndex({ mentorId: 1, status: 1 });
targetDb.webinars.createIndex({ status: 1, startsAt: 1 });
targetDb.webinars.createIndex({ assetClass: 1, status: 1 });
targetDb.webinar_registrations.createIndex({ webinarId: 1, userId: 1 }, { unique: true });
targetDb.webinar_registrations.createIndex({ userId: 1, registeredAt: -1 });
targetDb.webinar_questions.createIndex({ webinarId: 1, status: 1, upvotes: -1 });

// Domain 13: Market Feeds, Notifications & Audit
targetDb.system_notification_controls.createIndex({ channelKey: 1 }, { unique: true });
targetDb.notifications.createIndex({ userId: 1, createdAt: -1 });
targetDb.notifications.createIndex(
  { userId: 1, createdAt: -1 },
  { name: "notifications_unread_idx", partialFilterExpression: { readAt: null } }
);
targetDb.audit_logs.createIndex({ createdAt: -1 });
targetDb.audit_logs.createIndex({ entityType: 1, entityId: 1, createdAt: -1 });
targetDb.audit_logs.createIndex({ actorUserId: 1, createdAt: -1 });

print("ASSETIFY MongoDB collections (90), validators, and indexes initialized successfully.");

/*
Atlas Vector Search Index (create via Atlas UI / Atlas Admin API on assetify.ai_knowledge_chunks):
{
  "name": "ai_chunks_vector_idx",
  "type": "vectorSearch",
  "definition": {
    "fields": [
      { "type": "vector", "path": "embedding", "numDimensions": 1536, "similarity": "cosine" },
      { "type": "filter", "path": "status" },
      { "type": "filter", "path": "assetClass" }
    ]
  }
}

Recommended Append-Only DB Role for audit_logs & xp_ledger:
grant ONLY { actions: ["insert", "find"] } on assetify.audit_logs and assetify.xp_ledger
to the application writer user used by audit/XP services.
*/
