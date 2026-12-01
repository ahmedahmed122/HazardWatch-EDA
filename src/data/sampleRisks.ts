import type {
  ActionStatus,
  ControlType,
  EvalStage,
  MitigationAction,
  RiskCategory,
  RiskEvaluation,
  RiskRating,
  RiskRecord,
  RiskStatus,
  ScaleScore,
} from '../types/risk';
import {
  addDaysIsoDate,
  calculateEvaluation,
  computeAverageEvaluation,
} from '../utils/riskScoring';

export interface SampleRiskSeed {
  id: string;
  riskCode: string;
  title: string;
  description: string;
  department: string;
  location: string;
  category: RiskCategory;
  status: RiskStatus;
  nextReviewDate: string;
  initial: {
    severityPeople: ScaleScore;
    severityProperty: ScaleScore;
    likelihood: ScaleScore;
    notes: string;
  };
  followup?: {
    stage: EvalStage;
    severityPeople: ScaleScore;
    severityProperty: ScaleScore;
    likelihood: ScaleScore;
    notes: string;
  };
  actions: {
    controlMeasure: string;
    assignedToName: string;
    dueDate: string;
    status: ActionStatus;
    controlType?: ControlType;
  }[];
  peerRatings?: {
    uid: string;
    evaluatorName: string;
    evaluatorDepartment: string;
    severityPeople: ScaleScore;
    severityProperty: ScaleScore;
    likelihood: ScaleScore;
    notes: string;
  }[];
}

export function getSampleRiskSeeds(now: Date = new Date()): SampleRiskSeed[] {
  return [
    {
      id: 'sample_rsk_1001',
      riskCode: 'RSK-1001',
      title: 'Unventilated flammable solvent storage near electrical panel | تخزين مذيبات قابلة للاشتعال قرب لوحة كهرباء',
      description:
        'Organic solvent drums (acetone & ethanol) are staged within 1.5m of main distribution board without flame-arrestor grounding or continuous exhaust monitoring.',
      department: 'Chemical Storage & Warehouse',
      location: 'Building B — Solvent Bay 2',
      category: 'Fire',
      status: 'open',
      nextReviewDate: addDaysIsoDate(-4, now), // Overdue
      initial: {
        severityPeople: 5,
        severityProperty: 5,
        likelihood: 4,
        notes: 'Immediate stop-work issued during routine HSE walkthrough; vapor concentration above 15% LEL.',
      },
      actions: [
        {
          controlMeasure: 'Relocate all Class I flammable drums to grounded explosion-proof cabinet',
          assignedToName: 'Eng. Karim El-Sayed',
          dueDate: addDaysIsoDate(-1, now),
          status: 'in_progress',
          controlType: 'elimination',
        },
        {
          controlMeasure: 'Install ATEX-rated exhaust interlock and LEL continuous gas detector',
          assignedToName: 'Facilities Safety Team',
          dueDate: addDaysIsoDate(7, now),
          status: 'pending',
          controlType: 'engineering',
        },
      ],
      peerRatings: [
        {
          uid: 'peer_mona',
          evaluatorName: 'Dr. Mona Abdelrahman',
          evaluatorDepartment: 'Quality Control Lab',
          severityPeople: 5,
          severityProperty: 4,
          likelihood: 4,
          notes: 'High vapor risk near energized switchgear; supports immediate relocation.',
        },
        {
          uid: 'peer_karim',
          evaluatorName: 'Eng. Karim El-Sayed',
          evaluatorDepartment: 'Chemical Storage & Warehouse',
          severityPeople: 4,
          severityProperty: 5,
          likelihood: 3,
          notes: 'Intermittent exhaust fan lowers likelihood slightly to Possible, but asset loss remains Very High.',
        },
      ],
    },
    {
      id: 'sample_rsk_1002',
      riskCode: 'RSK-1002',
      title: 'Bypassed safety interlock on high-voltage switchgear | تعطيل قفل الأمان في لوحة الجهد العالي',
      description:
        'Maintenance door interlock on 11kV feeder panel #3 failed mechanically, allowing panel opening while busbars remain energized.',
      department: 'Electrical & Utilities',
      location: 'Main Substation — Panel Room A',
      category: 'Electrical',
      status: 'in_progress',
      nextReviewDate: addDaysIsoDate(3, now),
      initial: {
        severityPeople: 4,
        severityProperty: 4,
        likelihood: 4,
        notes: 'Arc-flash and electrocution exposure rated 16 (Operation not permissible). LOTO padlock applied.',
      },
      actions: [
        {
          controlMeasure: 'Enforce strict LOTO permit-to-work barrier and restrict substation key access',
          assignedToName: 'Eng. Tarek Mansour',
          dueDate: addDaysIsoDate(0, now),
          status: 'completed',
          controlType: 'administrative',
        },
        {
          controlMeasure: 'Replace mechanical Kirk-key interlock assembly and test trip relay',
          assignedToName: 'Electrical Maintenance Lead',
          dueDate: addDaysIsoDate(4, now),
          status: 'in_progress',
          controlType: 'engineering',
        },
      ],
    },
    {
      id: 'sample_rsk_1003',
      riskCode: 'RSK-1003',
      title: 'Corrosive acid transfer without splash shield | نقل أحماض مركزة بدون حاجز حماية',
      description:
        'Analysts manually pour concentrated hydrochloric acid from 25L carboys in QC prep area with intermittent face-shield compliance.',
      department: 'Quality Control Lab',
      location: 'Central Lab — Wet Chemistry Bench 4',
      category: 'Chemical',
      status: 'in_progress',
      nextReviewDate: addDaysIsoDate(10, now),
      initial: {
        severityPeople: 4,
        severityProperty: 2,
        likelihood: 4,
        notes: 'Initial score 16 before closed-system dispenser procurement.',
      },
      followup: {
        stage: 'followup',
        severityPeople: 3,
        severityProperty: 2,
        likelihood: 4,
        notes: 'Closed peristaltic dispensing pump installed; residual splash risk reduced to High Priority (12) pending annual eye-wash certification.',
      },
      actions: [
        {
          controlMeasure: 'Install closed-loop acid dispenser and dedicated polycarbonate splash guard',
          assignedToName: 'Dr. Mona Abdelrahman',
          dueDate: addDaysIsoDate(-2, now),
          status: 'completed',
          controlType: 'engineering',
        },
        {
          controlMeasure: 'Inspect and flow-test emergency eye-wash & drench shower weekly',
          assignedToName: 'QC Safety Officer',
          dueDate: addDaysIsoDate(8, now),
          status: 'pending',
          controlType: 'administrative',
        },
      ],
      peerRatings: [
        {
          uid: 'peer_mona',
          evaluatorName: 'Dr. Mona Abdelrahman',
          evaluatorDepartment: 'Quality Control Lab',
          severityPeople: 3,
          severityProperty: 2,
          likelihood: 4,
          notes: 'New pump reduced direct splash likelihood during daily acid prep.',
        },
        {
          uid: 'peer_sara',
          evaluatorName: 'Dr. Sara Mahmoud',
          evaluatorDepartment: 'Quality Control Lab',
          severityPeople: 3,
          severityProperty: 2,
          likelihood: 3,
          notes: 'Face-shield compliance improved after bench training.',
        },
      ],
    },
    {
      id: 'sample_rsk_1004',
      riskCode: 'RSK-1004',
      title: 'Unguarded drive belt on HVAC chiller compressor | سير حركة مكشوف في وحدة التبريد المركزية',
      description:
        'Sheet-metal safety guard removed during belt replacement was not bolted back, creating pinch/entanglement hazard for technicians.',
      department: 'Facilities & Maintenance',
      location: 'Roof Mechanical Plant — Chiller #2',
      category: 'Mechanical',
      status: 'open',
      nextReviewDate: addDaysIsoDate(-2, now), // Overdue
      initial: {
        severityPeople: 3,
        severityProperty: 2,
        likelihood: 5,
        notes: 'Rotating shaft exposed adjacent to routine pressure-gauge inspection walkway (Score 15 — High priority).',
      },
      actions: [
        {
          controlMeasure: 'Fabricate and secure interlocked steel mesh guard over drive pulley',
          assignedToName: 'Eng. Hany Nabil',
          dueDate: addDaysIsoDate(2, now),
          status: 'pending',
        },
      ],
    },
    {
      id: 'sample_rsk_1005',
      riskCode: 'RSK-1005',
      title: 'Bio-waste autoclave condensate drain odor & slip hazard | تسرب تكثيف جهاز التعقيم وخطر الانزلاق',
      description:
        'Floor trench near autoclave #1 pools warm condensate during sterilization cycles, creating slip risk and minor effluent overflow.',
      department: 'Pharmaceutical Operations',
      location: 'Sterile Wing — Decontamination Bay',
      category: 'Environmental',
      status: 'monitoring',
      nextReviewDate: addDaysIsoDate(18, now),
      initial: {
        severityPeople: 3,
        severityProperty: 2,
        likelihood: 3,
        notes: 'Moderate injury from fall on wet epoxy floor (Score 9 — Review at appropriate time).',
      },
      actions: [
        {
          controlMeasure: 'Install anti-slip drainage grating and high-level condensate float alarm',
          assignedToName: 'Operations Supervisor',
          dueDate: addDaysIsoDate(12, now),
          status: 'in_progress',
        },
      ],
    },
    {
      id: 'sample_rsk_1006',
      riskCode: 'RSK-1006',
      title: 'Repetitive pipetting strain in microbiology unit | إجهاد متكرر أثناء استخدام الماصات المعملية',
      description:
        'Extended manual sample preparation sessions (>4 hours) caused minor wrist fatigue among lab analysts.',
      department: 'Quality Control Lab',
      location: 'Microbiology Wing — Room 204',
      category: 'Ergonomic',
      status: 'monitoring',
      nextReviewDate: addDaysIsoDate(30, now),
      initial: {
        severityPeople: 2,
        severityProperty: 1,
        likelihood: 4,
        notes: 'Initial ergonomic assessment rated 8 (Review at appropriate time).',
      },
      followup: {
        stage: 'residual',
        severityPeople: 2,
        severityProperty: 1,
        likelihood: 2,
        notes: 'Electronic multi-channel pipettes deployed and 90-minute task rotation enforced. Residual risk reduced to 4 (Acceptable).',
      },
      actions: [
        {
          controlMeasure: 'Procure electronic ergonomic pipettes and anti-fatigue bench mats',
          assignedToName: 'Lab Manager',
          dueDate: addDaysIsoDate(-10, now),
          status: 'completed',
          controlType: 'substitution',
        },
      ],
    },
  ];
}

export interface LocalSandboxData {
  risks: RiskRecord[];
  evaluationsByRisk: Record<string, RiskEvaluation[]>;
  actionsByRisk: Record<string, MitigationAction[]>;
  ratingsByRisk: Record<string, RiskRating[]>;
}

export function buildLocalSandboxData(actorUid: string, actorName: string): LocalSandboxData {
  const now = new Date();
  const seeds = getSampleRiskSeeds(now);
  const risks: RiskRecord[] = [];
  const evaluationsByRisk: Record<string, RiskEvaluation[]> = {};
  const actionsByRisk: Record<string, MitigationAction[]> = {};
  const ratingsByRisk: Record<string, RiskRating[]> = {};

  seeds.forEach((seed, idx) => {
    const createdAt = new Date(now.getTime() - (14 - idx * 2) * 86400000);
    const updatedAt = seed.followup
      ? new Date(now.getTime() - (4 - Math.min(idx, 3)) * 86400000)
      : createdAt;

    const initialCalc = calculateEvaluation(
      seed.initial.severityPeople,
      seed.initial.severityProperty,
      seed.initial.likelihood
    );
    const currentCalc = seed.followup
      ? calculateEvaluation(
          seed.followup.severityPeople,
          seed.followup.severityProperty,
          seed.followup.likelihood
        )
      : initialCalc;

    const riskRatings: RiskRating[] = [
      {
        id: actorUid,
        uid: actorUid,
        evaluatorName: actorName,
        evaluatorDepartment: 'HSE & Emergency Response',
        ...initialCalc,
        notes: seed.initial.notes,
        createdAt,
        updatedAt: createdAt,
      },
    ];

    if (seed.peerRatings && seed.peerRatings.length > 0) {
      seed.peerRatings.forEach((pr, pIdx) => {
        const prCalc = calculateEvaluation(
          pr.severityPeople,
          pr.severityProperty,
          pr.likelihood
        );
        const ratedAt = new Date(createdAt.getTime() + (pIdx + 1) * 3600000 * 6);
        riskRatings.push({
          id: pr.uid,
          uid: pr.uid,
          evaluatorName: pr.evaluatorName,
          evaluatorDepartment: pr.evaluatorDepartment,
          ...prCalc,
          notes: pr.notes,
          createdAt: ratedAt,
          updatedAt: ratedAt,
        });
      });
    }

    const avgCalc = computeAverageEvaluation(riskRatings);
    ratingsByRisk[seed.id] = riskRatings;

    risks.push({
      id: seed.id,
      riskCode: seed.riskCode,
      title: seed.title,
      description: seed.description,
      department: seed.department,
      location: seed.location,
      category: seed.category,
      status: seed.status,
      photoDataUrl: '',
      nextReviewDate: seed.nextReviewDate,
      createdByUid: actorUid,
      createdByName: actorName,
      createdAt,
      updatedAt,
      initialEval: { ...initialCalc, evaluatedAt: createdAt },
      currentEval: { ...currentCalc, evaluatedAt: updatedAt },
      averageEval: { ...avgCalc, updatedAt },
    });

    const evals: RiskEvaluation[] = [
      {
        id: `${seed.id}_eval_initial`,
        stage: 'initial',
        ...initialCalc,
        notes: seed.initial.notes,
        nextReviewDate: seed.nextReviewDate,
        evaluatedByUid: actorUid,
        evaluatedByName: actorName,
        evaluatedAt: createdAt,
      },
    ];
    if (seed.followup) {
      evals.unshift({
        id: `${seed.id}_eval_followup`,
        stage: seed.followup.stage,
        ...currentCalc,
        notes: seed.followup.notes,
        nextReviewDate: seed.nextReviewDate,
        evaluatedByUid: actorUid,
        evaluatedByName: actorName,
        evaluatedAt: updatedAt,
      });
    }
    evaluationsByRisk[seed.id] = evals;

    actionsByRisk[seed.id] = seed.actions.map((a, aIdx) => ({
      id: `${seed.id}_action_${aIdx + 1}`,
      controlMeasure: a.controlMeasure,
      assignedToName: a.assignedToName,
      dueDate: a.dueDate,
      status: a.status,
      controlType: a.controlType,
      evidencePhotoDataUrl: '',
      completedAt: a.status === 'completed' ? updatedAt : null,
      createdByUid: actorUid,
      createdAt,
    }));
  });

  return { risks, evaluationsByRisk, actionsByRisk, ratingsByRisk };
}
