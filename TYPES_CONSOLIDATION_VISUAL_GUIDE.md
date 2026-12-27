# 🎨 Type Consolidation - Visual Guide

## 📊 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                   Types Admin Interface                      │
│                    /jana/types                               │
└────────┬────────────────────────────────────────────────────┘
         │
         ├─► [Load Types] ──► GET /api/jana/types
         │
         ├─► [Check Duplicates] ──► GET /api/jana/types/verify/duplicates
         │                               │
         │                               └─► Display Alert Panel
         │                                    ⚠️ 2 Duplicates Found
         │                                    • "Hotel" (3 IDs)
         │                                    • "Restaurant" (2 IDs)
         │
         ├─► [Create New Type] ──► POST /api/jana/types
         │                         ├─ Name Uniqueness Check ✅
         │                         └─ Create or Error
         │
         ├─► [Update Type] ──► PUT /api/jana/types
         │                    ├─ Name Uniqueness Check ✅
         │                    └─ Update or Error
         │
         └─► [Consolidate] ──► POST /api/jana/types/consolidate
                               ├─ Verify Parent ✓
                               ├─ Update Hierarchy
                               ├─ Sync Businesses ✓
                               ├─ Sync Forms ✓
                               ├─ Sync Templates ✓
                               ├─ Sync Orchestrator ✓
                               ├─ Log Activity ✓
                               └─ Return Success
```

## 🔄 Consolidation Flow Diagram

```
┌──────────────────────────────────────┐
│  Admin Opens /jana/types             │
└──────────────┬───────────────────────┘
               │
               ▼
        ┌──────────────┐
        │ Load Types   │
        └──────┬───────┘
               │
               ▼
     ┌─────────────────────┐
     │ Check for Duplicates│
     │ GET /duplicates     │
     └──────────┬──────────┘
                │
      ┌─────────┴──────────┐
      │                    │
      ▼ No Duplicates      ▼ Duplicates Found
   ┌────────────┐      ┌─────────────────────┐
   │ Show Types │      │ Show Alert Panel    │
   │   Tree     │      │ ⚠️ X Duplicates     │
   └────────────┘      │ [✨ Consolidate]    │
                       └──────────┬──────────┘
                                  │
                                  ▼
                          ┌────────────────┐
                          │ Open Modal     │
                          │ Select Parent  │
                          └────────┬───────┘
                                   │
                                   ▼
                          ┌────────────────────┐
                          │ User Confirms      │
                          │ "Consolidate Now"  │
                          └────────┬───────────┘
                                   │
                ┌──────────────────┼──────────────────┐
                │                  │                  │
                ▼                  ▼                  ▼
           ┌─────────────┐  ┌──────────────┐  ┌─────────────┐
           │ Update Type │  │ Update Biz   │  │ Update Forms│
           │ Hierarchy   │  │ (reassign)   │  │ (refs)      │
           └─────────────┘  └──────────────┘  └─────────────┘
                │                  │                  │
                └──────────────────┼──────────────────┘
                                   │
                ┌──────────────────┼──────────────────┐
                │                  │                  │
                ▼                  ▼                  ▼
           ┌─────────────┐  ┌──────────────┐  ┌─────────────┐
           │Update Card  │  │ Update Orch  │  │ Log Activity│
           │ Templates   │  │ (configs)    │  │ (audit)     │
           └─────────────┘  └──────────────┘  └─────────────┘
                │                  │                  │
                └──────────────────┼──────────────────┘
                                   │
                                   ▼
                          ┌────────────────────┐
                          │ Invalidate Caches  │
                          └────────┬───────────┘
                                   │
                                   ▼
                          ┌────────────────────┐
                          │ Return Success     │
                          │ Show Notification  │
                          └────────┬───────────┘
                                   │
                                   ▼
                          ┌────────────────────┐
                          │ Reload Page        │
                          │ No More Duplicates │
                          └────────────────────┘
```

## 🗂️ Type Hierarchy Visualization

### Before Consolidation

```
📦 Accommodation (PARENT)
├─ 🏨 hotel [45 businesses]
│   └─ custom_data: {...}
├─ 🏨 hotel_old [12 businesses]
│   └─ custom_data: {...}
├─ 🏨 hotel_legacy [8 businesses]
│   └─ custom_data: {...}
├─ 🌿 eco_lodge [18 businesses]
└─ ⛺ desert_camp [20 businesses]

⚠️ Status: 3 TYPES WITH SAME NAME
Total Businesses: 103
```

### Consolidation Operation

```
SELECT "hotel" AS parent_type
MERGE ["hotel_old", "hotel_legacy"]

UPDATE TYPE HIERARCHY:
  hotel_old.parent_id = "hotel"
  hotel_old.is_parent = FALSE

  hotel_legacy.parent_id = "hotel"
  hotel_legacy.is_parent = FALSE

UPDATE BUSINESSES (12 rows):
  type_id: "hotel_old" → "hotel"

UPDATE BUSINESSES (8 rows):
  type_id: "hotel_legacy" → "hotel"

UPDATE FORM_FIELDS:
  business_type_id: "hotel_old" → "hotel"
  business_type_id: "hotel_legacy" → "hotel"

UPDATE CARD_TEMPLATES:
  business_type_id: "hotel_old" → "hotel"
  business_type_id: "hotel_legacy" → "hotel"

✅ Consolidation Complete
```

### After Consolidation

```
📦 Accommodation (PARENT)
├─ 🏨 hotel [65 businesses] ✅ MERGED
│  ├─ hotel_old (child) [0 businesses]
│  └─ hotel_legacy (child) [0 businesses]
├─ 🌿 eco_lodge [18 businesses]
└─ ⛺ desert_camp [20 businesses]

✅ Status: NO DUPLICATES
Total Businesses: 103
```

## 📱 UI Component Layout

### Duplicate Alert Panel

```
┌─────────────────────────────────────────────────────────┐
│ ⚠️  2 Duplicate Type Names Detected                    │
│                                                          │
│ Multiple types share the same name. Consolidate        │
│ them under a parent type to ensure consistency.        │
│                                                          │
│ ┌──────────────────────┐ ┌──────────────────────┐      │
│ │ "Hotel" (3 types)    │ │"Restaurant" (2 types)│     │
│ │ hotel                │ │ restaurant           │      │
│ │ hotel2              │ │ rest_old            │      │
│ │ hotel3              │ │                      │      │
│ │                      │ │                      │      │
│ │ [✨ Consolidate Now] │ │ [✨ Consolidate Now] │      │
│ └──────────────────────┘ └──────────────────────┘      │
└─────────────────────────────────────────────────────────┘
```

### Consolidation Modal

```
┌────────────────────────────────────────────────────┐
│ ✨ Consolidate Duplicate Types              [×]    │
├────────────────────────────────────────────────────┤
│                                                     │
│ 📋 Consolidating: "Hotel" (3 types)               │
│ • hotel • hotel2 • hotel3                          │
│                                                     │
│ Select parent type to consolidate under:           │
│                                                     │
│ ⭕ 🏨 Hotel (hotel)                               │
│    ID: hotel                                       │
│                                                     │
│ ○  🏨 Hotel 2 (hotel2)                            │
│    ID: hotel2                                      │
│                                                     │
│ ○  🏨 Hotel 3 (hotel3)                            │
│    ID: hotel3                                      │
│                                                     │
│ ✅ What will happen:                              │
│ • 2 duplicate types become children               │
│ • 32 businesses reassigned to parent              │
│ • Form fields updated automatically               │
│ • Card templates synchronized                     │
│ • Orchestrator configurations updated             │
│                                                     │
├────────────────────────────────────────────────────┤
│                  [CANCEL] [✨ Consolidate Types]   │
└────────────────────────────────────────────────────┘
```

## 📊 Dependency Update Waterfall

```
┌──────────────────────────────────────┐
│ POST /api/jana/types/consolidate     │
└────────────────┬─────────────────────┘
                 │
         ┌───────▼────────┐
         │ Verify Parent  │
         │    Exists      │
         └───────┬────────┘
                 │
         ┌───────▼──────────────┐
         │ Update business_types│  ← 2 SQL updates
         │ (set parent_id)      │     Set is_parent=0
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │ Update businesses    │  ← 1 SQL update
         │ (reassign type_id)   │     20+ rows affected
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │ Update form_fields   │  ← 1 SQL update
         │ (update references)  │     Field definitions
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │Update card_templates │  ← 1 SQL update
         │ (update references)  │     Display templates
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │ Update orchestrator  │  ← Query detection
         │ (find & update)      │     Component configs
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │ Log to activity_log  │  ← 1 SQL insert
         │ (audit trail)        │     User email + msg
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │ Invalidate cache     │  ← In-memory cache
         │ (refresh)            │     businessTypes
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │ Return Success       │
         │ {success: true}      │
         └──────────────────────┘
```

## 🎯 Decision Tree

```
                    ┌─ Is Name Unique?
                    │
                YES │  NO
                    │
        ┌───────────┴────────────┐
        │                        │
        ▼                        ▼
    ✅ Allow              ❌ Deny
    Create/Update       Show Error
                        "Already exists as X"
                        [Suggest Consolidation]
                              │
                              ▼
                        User clicks
                        [✨ Consolidate]
                              │
                              ▼
                        ┌──────────────┐
                        │ Merge Types  │
                        │ Reassign All │
                        │   Deps       │
                        └──────┬───────┘
                               │
                               ▼
                        ✅ No Duplicates
```

---

**Visual Guide Created**: May 29, 2026  
**For**: siwafy.com Type Consolidation System
