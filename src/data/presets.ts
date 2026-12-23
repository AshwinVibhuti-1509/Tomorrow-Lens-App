import type {
  MetricKey,
  ParameterKey,
  RippleDriverKey,
  ScenarioPreset,
} from '../types/simulation';

export const FALLBACK_LABELS = {
  decisionTitle: 'Untitled Decision',
  alternativeA: 'Path A',
  alternativeB: 'Path B',
} as const;

export const METRIC_META: Record<
  MetricKey,
  {
    label: string;
    shortLabel: string;
    description: string;
    polarity: 'higher-better' | 'lower-better';
    scaleNote: string;
  }
> = {
  preparedness: {
    label: 'Preparedness',
    shortLabel: 'Prepared',
    description: 'Readiness, durable recall, and ability to execute under conditions.',
    polarity: 'higher-better',
    scaleNote: '0–100 (higher = stronger readiness)',
  },
  opportunity: {
    label: 'Opportunity',
    shortLabel: 'Opportunity',
    description: 'Future upside, room to iterate, and optionality created by this path.',
    polarity: 'higher-better',
    scaleNote: '0–100 (higher = broader upside)',
  },
  timePressure: {
    label: 'Time Pressure',
    shortLabel: 'Pressure',
    description: 'Compression, deadline stress, and rush risk carried along the branch.',
    polarity: 'lower-better',
    scaleNote: '0–100 (lower = calmer schedule)',
  },
  sustainability: {
    label: 'Sustainability',
    shortLabel: 'Sustain.',
    description: 'Whether pace and energy remain maintainable without burnout.',
    polarity: 'higher-better',
    scaleNote: '0–100 (higher = easier to sustain)',
  },
};

export const PARAMETER_META: Record<
  ParameterKey,
  {
    label: string;
    shortLabel: string;
    unitLabel: string;
    description: string;
    lowHint: string;
    highHint: string;
  }
> = {
  effort: {
    label: 'Effort',
    shortLabel: 'Effort',
    unitLabel: '/100',
    description: 'Intensity and focused energy invested toward the decision.',
    lowHint: 'Minimal push',
    highHint: 'All-out sprint',
  },
  consistency: {
    label: 'Consistency',
    shortLabel: 'Consistency',
    unitLabel: '/100',
    description: 'Repeatability of daily or weekly follow-through over time.',
    lowHint: 'Sporadic bursts',
    highHint: 'Steady rhythm',
  },
  uncertainty: {
    label: 'Uncertainty',
    shortLabel: 'Uncertainty',
    unitLabel: '/100',
    description: 'External unknowns, surprises, and variability outside your control.',
    lowHint: 'Predictable',
    highHint: 'Highly volatile',
  },
  availableTime: {
    label: 'Available Time',
    shortLabel: 'Time',
    unitLabel: '/100',
    description: 'Calendar runway and buffer available before outcomes crystallize.',
    lowHint: 'Tight window',
    highHint: 'Ample buffer',
  },
};

export const RIPPLE_DRIVER_META: Record<
  RippleDriverKey,
  {
    label: string;
    shortLabel: string;
    tagline: string;
  }
> = {
  effort: {
    label: 'Effort',
    shortLabel: 'Effort',
    tagline: 'Raises readiness and upside, yet can tax sustainability past its fatigue threshold.',
  },
  consistency: {
    label: 'Consistency',
    shortLabel: 'Consistency',
    tagline: 'Compounds retention on steady paths while shrinking pressure and stabilizing long-term pace.',
  },
  availableTime: {
    label: 'Available Time',
    shortLabel: 'Time',
    tagline: 'Directly relieves schedule compression and widens the room to adapt under surprises.',
  },
};

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'exam-prep',
    label: 'Exam Strategy',
    category: 'Academic',
    decisionTitle: 'Prepare for a major examination',
    alternativeA: 'Study consistently',
    alternativeB: 'Cram before the exam',
    contextNote:
      'Compares spaced daily sessions against concentrated last-minute revision over a multi-month arc.',
    defaultParams: {
      effort: 68,
      consistency: 72,
      uncertainty: 35,
      availableTime: 60,
    },
    horizonTimeframes: {
      short: 'Days 1–5',
      medium: 'Weeks 2–4',
      long: 'Months 3–6',
    },
    profileA: {
      archetype: 'steady',
      shortLabel: 'Steady cadence',
      description: 'Rewards consistency and distributes workload across time to protect retention.',
      fragilityBonus: 0,
      weights: {
        preparedness: {
          base: 12,
          effort: 0.34,
          consistency: 0.44,
          availableTime: 0.22,
          uncertainty: -0.14,
        },
        opportunity: {
          base: 14,
          effort: 0.25,
          consistency: 0.36,
          availableTime: 0.24,
          uncertainty: -0.12,
        },
        timePressure: {
          base: 54,
          effort: 0.14,
          consistency: -0.28,
          availableTime: -0.38,
          uncertainty: 0.22,
        },
        sustainability: {
          base: 34,
          effort: 0.08,
          consistency: 0.34,
          availableTime: 0.26,
          uncertainty: -0.14,
          effortKnee: 65,
          effortKneeSlope: 0.2,
        },
      },
      horizons: {
        short: {
          preparedness: -8,
          opportunity: -6,
          timePressure: -4,
          sustainability: 4,
          uncertaintySpread: 0,
          summary: 'Progress feels gradual at first, yet workload stays calm and recoverable.',
        },
        medium: {
          preparedness: 2,
          opportunity: 3,
          timePressure: -3,
          sustainability: 2,
          uncertaintySpread: 4,
          summary: 'Spaced repetition begins compounding; weak concepts surface early enough to repair.',
        },
        long: {
          preparedness: 10,
          opportunity: 9,
          timePressure: -6,
          sustainability: 3,
          uncertaintySpread: 7,
          summary: 'Concepts hold durable structure, leaving energy for follow-on courses and synthesis.',
        },
      },
      factorNotes: {
        effort: 'Sustained focus deepens conceptual links without requiring marathon nights.',
        consistency: 'Primary multiplier: frequent retrieval builds durable recall across weeks.',
        uncertainty: 'Buffer time absorbs unexpected exam topics or difficult chapters.',
        availableTime: 'Extra runway lets revision stay evenly spaced instead of compressed.',
      },
    },
    profileB: {
      archetype: 'burst',
      shortLabel: 'Burst sprint',
      description: 'Leans heavily on late effort bursts; short-term spike trades away retention and calm.',
      fragilityBonus: 4,
      weights: {
        preparedness: {
          base: 10,
          effort: 0.44,
          consistency: 0.14,
          availableTime: 0.18,
          uncertainty: -0.24,
        },
        opportunity: {
          base: 10,
          effort: 0.24,
          consistency: 0.12,
          availableTime: 0.16,
          uncertainty: -0.2,
        },
        timePressure: {
          base: 72,
          effort: 0.26,
          consistency: -0.1,
          availableTime: -0.32,
          uncertainty: 0.3,
        },
        sustainability: {
          base: 46,
          effort: 0.04,
          consistency: 0.08,
          availableTime: 0.22,
          uncertainty: -0.24,
          effortKnee: 45,
          effortKneeSlope: 0.34,
        },
      },
      horizons: {
        short: {
          preparedness: 9,
          opportunity: 3,
          timePressure: 10,
          sustainability: -6,
          uncertaintySpread: 1,
          summary: 'An intense burst produces fast surface recall, but sleep debt and stress rise sharply.',
        },
        medium: {
          preparedness: -6,
          opportunity: -4,
          timePressure: 4,
          sustainability: -8,
          uncertaintySpread: 5,
          summary: 'Without spaced reinforcement, unfamiliar details fade quickly after the exam window.',
        },
        long: {
          preparedness: -14,
          opportunity: -9,
          timePressure: 0,
          sustainability: -10,
          uncertaintySpread: 9,
          summary: 'Later subjects that build on this material require costly re-learning from scratch.',
        },
      },
      factorNotes: {
        effort: 'Raw intensity drives short-term recall, yet triggers steep fatigue above moderate load.',
        consistency: 'Limited leverage because most study volume arrives in a single narrow window.',
        uncertainty: 'Small surprises (illness or tricky questions) hit much harder with zero buffer.',
        availableTime: 'Extra calendar days help only modestly when work remains clustered at the end.',
      },
    },
  },
  {
    id: 'skill-learning',
    label: 'Skill Growth',
    category: 'Career & Craft',
    decisionTitle: 'Invest in learning a new technical skill',
    alternativeA: 'Learn a new skill now',
    alternativeB: 'Postpone learning',
    contextNote:
      'Explores near-term learning friction against long-term compounding capability and optionality.',
    defaultParams: {
      effort: 64,
      consistency: 66,
      uncertainty: 42,
      availableTime: 52,
    },
    horizonTimeframes: {
      short: 'Weeks 1–3',
      medium: 'Months 2–4',
      long: 'Year 1+',
    },
    profileA: {
      archetype: 'compound',
      shortLabel: 'Compounding path',
      description: 'Accepts modest upfront friction to unlock stronger future leverage and adaptability.',
      fragilityBonus: 1,
      weights: {
        preparedness: {
          base: 10,
          effort: 0.36,
          consistency: 0.4,
          availableTime: 0.24,
          uncertainty: -0.15,
        },
        opportunity: {
          base: 22,
          effort: 0.3,
          consistency: 0.32,
          availableTime: 0.22,
          uncertainty: -0.08,
        },
        timePressure: {
          base: 60,
          effort: 0.2,
          consistency: -0.2,
          availableTime: -0.36,
          uncertainty: 0.2,
        },
        sustainability: {
          base: 32,
          effort: 0.06,
          consistency: 0.32,
          availableTime: 0.28,
          uncertainty: -0.16,
          effortKnee: 62,
          effortKneeSlope: 0.22,
        },
      },
      horizons: {
        short: {
          preparedness: -11,
          opportunity: -4,
          timePressure: 7,
          sustainability: -4,
          uncertaintySpread: 1,
          summary: 'The beginner dip consumes extra hours and feels slower than familiar routines.',
        },
        medium: {
          preparedness: 3,
          opportunity: 8,
          timePressure: -4,
          sustainability: 2,
          uncertaintySpread: 4,
          summary: 'Working prototypes appear; new collaborations and problem spaces start opening up.',
        },
        long: {
          preparedness: 13,
          opportunity: 15,
          timePressure: -9,
          sustainability: 6,
          uncertaintySpread: 8,
          summary: 'Fluency compounds across projects, giving wider choices when opportunities shift.',
        },
      },
      factorNotes: {
        effort: 'Deliberate practice speeds up escaping the awkward early learning phase.',
        consistency: 'Regular small sessions keep momentum alive through unfamiliar concepts.',
        uncertainty: 'Changing tools introduce noise, though adaptable fundamentals travel well.',
        availableTime: 'Dedicated calendar slots keep practice from colliding with daily obligations.',
      },
    },
    profileB: {
      archetype: 'defer',
      shortLabel: 'Deferred path',
      description: 'Protects near-term comfort and free hours while quietly eroding future optionality.',
      fragilityBonus: 3,
      weights: {
        preparedness: {
          base: 8,
          effort: 0.16,
          consistency: 0.14,
          availableTime: 0.14,
          uncertainty: -0.22,
        },
        opportunity: {
          base: 14,
          effort: 0.14,
          consistency: 0.14,
          availableTime: 0.14,
          uncertainty: -0.24,
        },
        timePressure: {
          base: 46,
          effort: 0.08,
          consistency: -0.1,
          availableTime: -0.24,
          uncertainty: 0.28,
        },
        sustainability: {
          base: 58,
          effort: 0.02,
          consistency: 0.12,
          availableTime: 0.18,
          uncertainty: -0.22,
          effortKnee: 55,
          effortKneeSlope: 0.18,
        },
      },
      horizons: {
        short: {
          preparedness: 4,
          opportunity: 2,
          timePressure: -12,
          sustainability: 12,
          uncertaintySpread: 0,
          summary: 'Immediate routine stays effortless and schedule pressure drops in the near term.',
        },
        medium: {
          preparedness: -8,
          opportunity: -10,
          timePressure: 8,
          sustainability: -4,
          uncertaintySpread: 5,
          summary: 'Skill gaps become visible when newer projects ask for unfamiliar capabilities.',
        },
        long: {
          preparedness: -16,
          opportunity: -16,
          timePressure: 18,
          sustainability: -12,
          uncertaintySpread: 10,
          summary: 'Delayed learning turns into urgent catch-up pressure with narrower options available.',
        },
      },
      factorNotes: {
        effort: 'Current effort mostly maintains the status quo rather than expanding capability.',
        consistency: 'Steady habits help existing routines, yet cannot replace starting the new skill.',
        uncertainty: 'Sudden shifts in demand carry higher surprise risk when preparation is deferred.',
        availableTime: 'Free time today eases current stress, but does not stay banked for future crunch.',
      },
    },
  },
  {
    id: 'project-timing',
    label: 'Project Timing',
    category: 'Execution',
    decisionTitle: 'Choose when to complete a major project',
    alternativeA: 'Complete the project early',
    alternativeB: 'Delay the project',
    contextNote:
      'Weighs upfront build commitment and early review margin against deferred effort and deadline crunch.',
    defaultParams: {
      effort: 72,
      consistency: 64,
      uncertainty: 38,
      availableTime: 58,
    },
    horizonTimeframes: {
      short: 'Week 1',
      medium: 'Weeks 2–3',
      long: 'Launch & Beyond',
    },
    profileA: {
      archetype: 'frontload',
      shortLabel: 'Front-loaded path',
      description: 'Shifts core build earlier to reserve room for feedback, testing, and calm delivery.',
      fragilityBonus: 0,
      weights: {
        preparedness: {
          base: 16,
          effort: 0.36,
          consistency: 0.36,
          availableTime: 0.24,
          uncertainty: -0.14,
        },
        opportunity: {
          base: 18,
          effort: 0.28,
          consistency: 0.3,
          availableTime: 0.26,
          uncertainty: -0.1,
        },
        timePressure: {
          base: 56,
          effort: 0.18,
          consistency: -0.26,
          availableTime: -0.4,
          uncertainty: 0.2,
        },
        sustainability: {
          base: 36,
          effort: 0.06,
          consistency: 0.3,
          availableTime: 0.28,
          uncertainty: -0.14,
          effortKnee: 64,
          effortKneeSlope: 0.2,
        },
      },
      horizons: {
        short: {
          preparedness: -2,
          opportunity: -2,
          timePressure: 8,
          sustainability: -4,
          uncertaintySpread: 0,
          summary: 'Starting decisively concentrates attention early while others are still planning.',
        },
        medium: {
          preparedness: 6,
          opportunity: 8,
          timePressure: -8,
          sustainability: 4,
          uncertaintySpread: 4,
          summary: 'An early draft unlocks feedback cycles, bug fixes, and scope refinements calmly.',
        },
        long: {
          preparedness: 11,
          opportunity: 11,
          timePressure: -12,
          sustainability: 8,
          uncertaintySpread: 6,
          summary: 'Delivery lands polished and predictable, preserving energy for the next milestone.',
        },
      },
      factorNotes: {
        effort: 'Front-loaded focus clears major unknowns before the deadline closes in.',
        consistency: 'Reliable checkpoints keep progress steady without midnight heroics.',
        uncertainty: 'Hidden dependencies are discovered while enough runway remains to solve them.',
        availableTime: 'Remaining buffer converts directly into quality polish and risk margin.',
      },
    },
    profileB: {
      archetype: 'backload',
      shortLabel: 'Back-loaded path',
      description: 'Saves effort up front, concentrating integration risk and stress near the deadline.',
      fragilityBonus: 5,
      weights: {
        preparedness: {
          base: 8,
          effort: 0.32,
          consistency: 0.16,
          availableTime: 0.18,
          uncertainty: -0.26,
        },
        opportunity: {
          base: 8,
          effort: 0.2,
          consistency: 0.14,
          availableTime: 0.16,
          uncertainty: -0.22,
        },
        timePressure: {
          base: 76,
          effort: 0.24,
          consistency: -0.1,
          availableTime: -0.34,
          uncertainty: 0.32,
        },
        sustainability: {
          base: 42,
          effort: 0.04,
          consistency: 0.1,
          availableTime: 0.22,
          uncertainty: -0.24,
          effortKnee: 46,
          effortKneeSlope: 0.32,
        },
      },
      horizons: {
        short: {
          preparedness: 2,
          opportunity: 2,
          timePressure: -14,
          sustainability: 10,
          uncertaintySpread: 1,
          summary: 'Early days feel open and unhurried, yet core unknowns remain untested.',
        },
        medium: {
          preparedness: -4,
          opportunity: -5,
          timePressure: 10,
          sustainability: -6,
          uncertaintySpread: 6,
          summary: 'Remaining work compresses rapidly; integration bugs collide with reduced review time.',
        },
        long: {
          preparedness: -12,
          opportunity: -10,
          timePressure: 14,
          sustainability: -12,
          uncertaintySpread: 10,
          summary: 'Shipping under rush leaves shortcuts and cleanup debt extending past launch day.',
        },
      },
      factorNotes: {
        effort: 'Effort must spike sharply near the finish, magnifying rework and fatigue costs.',
        consistency: 'Irregular cadence limits the benefit of incremental reviews and checkpoints.',
        uncertainty: 'Late surprises leave minimal margin to adjust scope or verify quality.',
        availableTime: 'Extra days are helpful only if execution actually begins before the bottleneck.',
      },
    },
  },
];

export const DEFAULT_PRESET_ID = SCENARIO_PRESETS[0].id;

export function getPresetById(presetId: string): ScenarioPreset {
  return (
    SCENARIO_PRESETS.find((preset) => preset.id === presetId) ?? SCENARIO_PRESETS[0]
  );
}
