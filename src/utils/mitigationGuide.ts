import type { ControlType, RiskCategory, RiskTier } from '../types/risk';

export const CONTROL_HIERARCHY_ORDER: ControlType[] = [
  'elimination',
  'substitution',
  'engineering',
  'administrative',
  'ppe',
];

export interface ControlTypeMeta {
  type: ControlType;
  rank: number;
  labelEn: string;
  labelAr: string;
  descEn: string;
  descAr: string;
  badgeClass: string;
}

export const CONTROL_TYPE_META: Record<ControlType, ControlTypeMeta> = {
  elimination: {
    type: 'elimination',
    rank: 1,
    labelEn: 'Elimination',
    labelAr: 'الإزالة',
    descEn: 'Physically remove the hazard completely',
    descAr: 'إزالة مصدر الخطر نهائياً من بيئة العمل',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  substitution: {
    type: 'substitution',
    rank: 2,
    labelEn: 'Substitution',
    labelAr: 'الاستبدال',
    descEn: 'Replace with a less hazardous material or process',
    descAr: 'استبدال المادة أو العملية بأخرى أقل خطورة',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  engineering: {
    type: 'engineering',
    rank: 3,
    labelEn: 'Engineering Control',
    labelAr: 'تحكم هندسي',
    descEn: 'Isolate people from the hazard with physical barriers or systems',
    descAr: 'عزل العاملين عن الخطر بحواجز أو أنظمة تهوية وفصل هندسية',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  administrative: {
    type: 'administrative',
    rank: 4,
    labelEn: 'Administrative Control',
    labelAr: 'تحكم إداري',
    descEn: 'Change work procedures, signage, permits, and training',
    descAr: 'تطبيق إجراءات تشغيل آمنة وتصاريح عمل ولوحات إرشادية وتدريب',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  ppe: {
    type: 'ppe',
    rank: 5,
    labelEn: 'PPE',
    labelAr: 'معدات وقاية شخصية',
    descEn: 'Protect personnel with appropriate personal protective gear',
    descAr: 'حماية العاملين باستخدام مهمات الوقاية الشخصية المناسبة',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
  },
};

export interface RecommendedControl {
  id: string;
  controlType: ControlType;
  measureEn: string;
  measureAr: string;
  impactEn: string;
  impactAr: string;
}

export interface MitigationPlaybook {
  urgencyEn: string;
  urgencyAr: string;
  targetHintEn: string;
  targetHintAr: string;
  controls: RecommendedControl[];
}

const CATEGORY_CONTROLS: Record<RiskCategory, RecommendedControl[]> = {
  Fire: [
    {
      id: 'fire-1',
      controlType: 'elimination',
      measureEn: 'Remove all flammable solvents and ignition sources from electrical or confined areas',
      measureAr: 'إزالة جميع المذيبات القابلة للاشتعال ومصادر الشرر من مناطق الكهرباء والأماكن المغلقة',
      impactEn: 'Eliminates ignition triangle; drops Likelihood to Rarely (1)',
      impactAr: 'يكسر مثلث الاشتعال ويخفض الاحتمالية إلى نادر الحدوث (1)',
    },
    {
      id: 'fire-2',
      controlType: 'substitution',
      measureEn: 'Substitute low-flashpoint solvents with water-based or higher-flashpoint alternatives',
      measureAr: 'استبدال المذيبات ذات نقطة الوميض المنخفضة ببدائل مائية أو أعلى أماناً',
      impactEn: 'Reduces both vapor ignition likelihood and blast severity',
      impactAr: 'يقلل احتمالية اشتعال الأبخرة وشدة الحريق المحتمل',
    },
    {
      id: 'fire-3',
      controlType: 'engineering',
      measureEn: 'Install ATEX/explosion-proof exhaust ventilation, fire-rated cabinets, and LEL gas detectors',
      measureAr: 'تركيب شفاطات تهوية مقاومة للانفجار وخزائن مقاومة للحريق وكواشف غاز LEL',
      impactEn: 'Prevents explosive vapor buildup and contains fire spread',
      impactAr: 'يمنع تراكم الأبخرة القابلة للانفجار ويحد من انتشار الحريق',
    },
    {
      id: 'fire-4',
      controlType: 'administrative',
      measureEn: 'Enforce Hot-Work Permit system, grounding/bonding checklists, and weekly fire extinguisher inspections',
      measureAr: 'تطبيق نظام تصاريح الأعمال الساخنة والتأريض وفحص طفايات الحريق أسبوعياً',
      impactEn: 'Controls human error and ensures rapid emergency response',
      impactAr: 'يحد من الأخطاء البشرية ويضمن سرعة الاستجابة للطوارئ',
    },
    {
      id: 'fire-5',
      controlType: 'ppe',
      measureEn: 'Mandate flame-resistant (FR) lab coats, anti-static footwear, and chemical splash goggles',
      measureAr: 'إلزام العاملين بمعاطف مقاومة للهب وأحذية مضادة للكهرباء الساكنة ونظارات واقية',
      impactEn: 'Minimizes burn injury severity as last line of defense',
      impactAr: 'يقلل شدة إصابات الحروق كخط دفاع أخير',
    },
  ],
  Electrical: [
    {
      id: 'elec-1',
      controlType: 'elimination',
      measureEn: 'De-energize circuits completely and verify zero-energy state before any maintenance',
      measureAr: 'فصل التيار الكهربائي بالكامل والتحقق من انعدام الجهد قبل أي أعمال صيانة',
      impactEn: 'Removes electrocution and arc-flash energy at source',
      impactAr: 'يزيل خطر الصعق والقوس الكهربائي من المصدر',
    },
    {
      id: 'elec-2',
      controlType: 'substitution',
      measureEn: 'Replace exposed high-voltage controls with extra-low-voltage (24V DC) remote actuation',
      measureAr: 'استبدال دوائر التحكم عالية الجهد بدوائر تشغيل عن بُعد بجهد منخفض آمن (24 فولت)',
      impactEn: 'Significantly lowers shock severity during routine operation',
      impactAr: 'يخفض شدة الصدمة الكهربائية بشكل كبير أثناء التشغيل اليومي',
    },
    {
      id: 'elec-3',
      controlType: 'engineering',
      measureEn: 'Restore mechanical safety interlocks, install GFCI/RCD breakers, and seal live busbars with IP2X barriers',
      measureAr: 'إعادة تفعيل أقفال الأمان الميكانيكية وتركيب قواطع تسرب أرضي RCD وعزل القضبان الحية',
      impactEn: 'Prevents accidental contact and trips faults in milliseconds',
      impactAr: 'يمنع التلامس العرضي ويفصل الأعطال في أجزاء من الثانية',
    },
    {
      id: 'elec-4',
      controlType: 'administrative',
      measureEn: 'Implement Lockout/Tagout (LOTO) procedure, restrict access to licensed electricians, and post arc-flash labels',
      measureAr: 'تطبيق إجراء القفل والوسم (LOTO) وقصر الدخول على الفنيين المعتمدين ووضع ملصقات التحذير',
      impactEn: 'Prevents unauthorized re-energization and bypasses',
      impactAr: 'يمنع إعادة توصيل التيار بشكل غير مصرح به أو تعطيل الأقفال',
    },
    {
      id: 'elec-5',
      controlType: 'ppe',
      measureEn: 'Require arc-rated face shields, Class 0/2 insulated gloves, and dielectric mats',
      measureAr: 'إلزام ارتداء واقي وجه ضد القوس الكهربائي وقفازات عازلة وسجاد عازل للكهرباء',
      impactEn: 'Protects technicians during mandatory live-voltage testing',
      impactAr: 'يحمي الفنيين أثناء الفحص الكهربائي الضروري',
    },
  ],
  Chemical: [
    {
      id: 'chem-1',
      controlType: 'elimination',
      measureEn: 'Eliminate manual open pouring by switching to pre-diluted ready-to-use reagent cartridges',
      measureAr: 'إلغاء السكب اليدوي المفتوح باستخدام عبوات كواشف جاهزة ومخففة مسبقاً',
      impactEn: 'Removes direct splash and inhalation exposure',
      impactAr: 'يلغي التعرض المباشر للرذاذ واستنشاق الأبخرة',
    },
    {
      id: 'chem-2',
      controlType: 'substitution',
      measureEn: 'Substitute highly corrosive or toxic reagents with lower-hazard analytical alternatives',
      measureAr: 'استبدال المواد الكيميائية شديدة التآكل أو السمية ببدائل أقل خطورة',
      impactEn: 'Reduces potential injury severity from chemical burns/toxicity',
      impactAr: 'يخفض شدة الإصابات الناتجة عن الحروق الكيميائية أو التسمم',
    },
    {
      id: 'chem-3',
      controlType: 'engineering',
      measureEn: 'Perform transfers inside certified fume hoods with closed dispensing pumps, splash shields, and secondary containment',
      measureAr: 'تنفيذ عمليات النقل داخل هود سحب أبخرة معتمد بمضخات مغلقة وحواجز رذاذ وأحواض احتواء ثانوي',
      impactEn: 'Captures toxic vapors and blocks liquid splashes physically',
      impactAr: 'يسحب الأبخرة السامة ويمنع تطاير السوائل مادياً',
    },
    {
      id: 'chem-4',
      controlType: 'administrative',
      measureEn: 'Maintain accessible SDS binders, GHS labeling, segregation matrix, and weekly eyewash/shower flow tests',
      measureAr: 'توفير صحائف بيانات السلامة SDS وبطاقات GHS وفصل المواد المتنافرة وفحص دش الطوارئ أسبوعياً',
      impactEn: 'Prevents incompatible mixing and minimizes emergency response time',
      impactAr: 'يمنع خلط المواد المتنافرة ويقلل زمن الاستجابة للطوارئ',
    },
    {
      id: 'chem-5',
      controlType: 'ppe',
      measureEn: 'Enforce chemical-resistant gloves (nitrile/neoprene), full face shield, acid apron, and cartridge respirator',
      measureAr: 'إلزام ارتداء قفازات مقاومة للكيماويات وواقي وجه كامل ومريلة مقاومة للأحماض وكمامة بفلتر',
      impactEn: 'Shields skin, eyes, and respiratory tract during handling',
      impactAr: 'يحمي الجلد والعينين والجهاز التنفسي أثناء التداول',
    },
  ],
  Mechanical: [
    {
      id: 'mech-1',
      controlType: 'elimination',
      measureEn: 'Automate inspection/lubrication points remotely so personnel never approach moving parts',
      measureAr: 'أتمتة نقاط الفحص والتشحيم عن بُعد لمنع اقتراب العاملين من الأجزاء المتحركة',
      impactEn: 'Removes pinch-point and entanglement exposure entirely',
      impactAr: 'يزيل خطر الانحشار والالتفاف بالأجزاء الدوارة بالكامل',
    },
    {
      id: 'mech-2',
      controlType: 'substitution',
      measureEn: 'Replace exposed belt/chain drives with sealed direct-drive motor assemblies',
      measureAr: 'استبدال السيور والسلاسل المكشوفة بمحركات دفع مباشر مغلقة بالكامل',
      impactEn: 'Eliminates nip points and flying belt failure hazards',
      impactAr: 'يلغي نقاط السحب وخطر انقطاع السيور',
    },
    {
      id: 'mech-3',
      controlType: 'engineering',
      measureEn: 'Install fixed bolted perimeter machine guards, interlocked access doors, and emergency stop (E-Stop) pull cords',
      measureAr: 'تركيب أغطية حماية ثابتة ومفاتيح فصل أمان للأبواب وأزرار إيقاف طوارئ E-Stop',
      impactEn: 'Physically blocks limbs from reaching hazardous motion zones',
      impactAr: 'يمنع وصول الأطراف مادياً إلى مناطق الحركة الخطرة',
    },
    {
      id: 'mech-4',
      controlType: 'administrative',
      measureEn: 'Enforce zero-energy LOTO before guard removal, pre-shift guard integrity checks, and no-loose-clothing rules',
      measureAr: 'تطبيق القفل والوسم قبل فك الأغطية وفحص الحواجز قبل كل وردية ومنع الملابس الفضفاضة',
      impactEn: 'Prevents unexpected startup during servicing',
      impactAr: 'يمنع التشغيل المفاجئ أثناء الصيانة',
    },
    {
      id: 'mech-5',
      controlType: 'ppe',
      measureEn: 'Provide cut-resistant gloves (only when non-entangling), safety footwear, and impact-rated eye protection',
      measureAr: 'توفير أحذية سلامة ونظارات مقاومة للصدمات وقفازات مناسبة لا تتسبب في الالتفاف',
      impactEn: 'Reduces severity of impact or laceration injuries',
      impactAr: 'يقلل شدة إصابات الصدمات والجروح',
    },
  ],
  Ergonomic: [
    {
      id: 'ergo-1',
      controlType: 'elimination',
      measureEn: 'Eliminate manual heavy lifting or repetitive motion via automated liquid handlers or pallet lifts',
      measureAr: 'إلغاء الرفع اليدوي الثقيل أو الحركة المتكررة عبر أنظمة مناولة أو ماصات آلية',
      impactEn: 'Removes musculoskeletal strain source completely',
      impactAr: 'يزيل سبب الإجهاد العضلي والهيكلي نهائياً',
    },
    {
      id: 'ergo-2',
      controlType: 'substitution',
      measureEn: 'Replace manual plunger pipettes and bulky containers with electronic multi-channel pipettes and lighter packs',
      measureAr: 'استبدال الماصات اليدوية والعبوات الثقيلة بماصات إلكترونية وعبوات أخف وزناً',
      impactEn: 'Cuts repetitive thumb force and wrist torque by over 60%',
      impactAr: 'يخفض الإجهاد المتكرر على اليد والمعصم بأكثر من 60%',
    },
    {
      id: 'ergo-3',
      controlType: 'engineering',
      measureEn: 'Install height-adjustable workstations, anti-fatigue floor mats, and ergonomic lab stools with lumbar support',
      measureAr: 'توفير طاولات عمل قابلة لتعديل الارتفاع وسجاد مضاد للإجهاد وكراسي طبية داعمة للظهر',
      impactEn: 'Maintains neutral posture throughout shifts',
      impactAr: 'يحافظ على وضعية جسم سليمة طوال ساعات العمل',
    },
    {
      id: 'ergo-4',
      controlType: 'administrative',
      measureEn: 'Schedule 2-hour task rotation, micro-breaks every 45 minutes, and annual ergonomic posture training',
      measureAr: 'جدولة التناوب الوظيفي كل ساعتين واستراحات قصيرة كل 45 دقيقة وتدريب سنوي على الأرجونوميكس',
      impactEn: 'Prevents cumulative trauma disorders over time',
      impactAr: 'يمنع الإصابات التراكمية على المدى الطويل',
    },
    {
      id: 'ergo-5',
      controlType: 'ppe',
      measureEn: 'Provide ergonomic wrist supports or cushioned anti-vibration gloves where applicable',
      measureAr: 'توفير دعامات معصم مريحة أو قفازات ممتصة للاهتزازات عند الحاجة',
      impactEn: 'Offers supplementary comfort alongside primary controls',
      impactAr: 'يوفر دعماً إضافياً بجانب الضوابط الأساسية',
    },
  ],
  Environmental: [
    {
      id: 'env-1',
      controlType: 'elimination',
      measureEn: 'Eliminate hazardous effluent or condensate discharge by adopting closed-loop dry processes',
      measureAr: 'إلغاء التصريف الخطير أو تسرب التكثيف باعتماد أنظمة مغلقة جافة',
      impactEn: 'Prevents environmental contamination and slip hazards at source',
      impactAr: 'يمنع التلوث البيئي ومخاطر الانزلاق من المصدر',
    },
    {
      id: 'env-2',
      controlType: 'substitution',
      measureEn: 'Switch to biodegradable cleaning agents and non-toxic refrigerants/consumables',
      measureAr: 'استبدال المنظفات والمواد المستهلكة ببدائل قابلة للتحلل الحيوي وغير سامة',
      impactEn: 'Lowers ecological and wastewater impact severity',
      impactAr: 'يخفض شدة التأثير البيئي وتلوث الصرف',
    },
    {
      id: 'env-3',
      controlType: 'engineering',
      measureEn: 'Install sealed drain traps, secondary spill bunds (110% capacity), HEPA exhaust filtration, and slip-resistant flooring',
      measureAr: 'تركيب مصائد صرف محكمة وأحواض احتواء ثانوي (110%) وفلاتر HEPA وأرضيات مانعة للانزلاق',
      impactEn: 'Contains spills/leaks and eliminates wet-floor slip exposure',
      impactAr: 'يحتوي التسربات ويمنع مخاطر الانزلاق والأبخرة',
    },
    {
      id: 'env-4',
      controlType: 'administrative',
      measureEn: 'Deploy spill-response kits with quarterly drills, waste-segregation logs, and preventive drain maintenance',
      measureAr: 'تجهيز حقائب احتواء الانسكاب وتدريبات ربع سنوية وسجلات فصل النفايات وصيانة الصرف الدورية',
      impactEn: 'Ensures rapid containment and regulatory compliance',
      impactAr: 'يضمن الاحتواء السريع والامتثال للاشتراطات البيئية',
    },
    {
      id: 'env-5',
      controlType: 'ppe',
      measureEn: 'Require slip-resistant waterproof boots, splash goggles, and chemical-resistant spill-response gloves',
      measureAr: 'إلزام ارتداء أحذية مقاومة للانزلاق والماء ونظارات واقية وقفازات للتعامل مع الانسكابات',
      impactEn: 'Protects cleanup personnel during spill or leak response',
      impactAr: 'يحمي فريق التعامل مع التسربات والانسكابات',
    },
  ],
  Other: [
    {
      id: 'oth-1',
      controlType: 'elimination',
      measureEn: 'Redesign the workflow to remove the hazardous task or exposure source completely',
      measureAr: 'إعادة تصميم خطوات العمل لإزالة المهمة الخطرة أو مصدر التعرض نهائياً',
      impactEn: 'Most effective control — removes risk permanently',
      impactAr: 'أقوى مستوى تحكم — يزيل الخطر بشكل دائم',
    },
    {
      id: 'oth-2',
      controlType: 'substitution',
      measureEn: 'Replace the equipment, tool, or method with an inherently safer certified alternative',
      measureAr: 'استبدال المعدة أو الأداة أو الطريقة ببديل معتمد أكثر أماناً بطبيعته',
      impactEn: 'Lowers baseline severity and likelihood before exposure',
      impactAr: 'يخفض الشدة والاحتمالية الأساسية قبل حدوث التعرض',
    },
    {
      id: 'oth-3',
      controlType: 'engineering',
      measureEn: 'Install physical barriers, interlocks, warning sensors, or local isolation enclosures',
      measureAr: 'تركيب حواجز مادية أو حساسات إنذار أو أقفال أمان أو عزل موضعي للخطر',
      impactEn: 'Reduces reliance on human memory and isolates workers',
      impactAr: 'يقلل الاعتماد على السلوك البشري ويعزل العاملين عن الخطر',
    },
    {
      id: 'oth-4',
      controlType: 'administrative',
      measureEn: 'Issue written SOPs, restricted access signage, competency training, and scheduled supervisor audits',
      measureAr: 'إصدار تعليمات تشغيل آمنة ولوحات تحذيرية وتدريب وتفتيش إشرافي مجدول',
      impactEn: 'Standardizes safe practices and catches deviations early',
      impactAr: 'يوحّد الممارسات الآمنة ويكشف الانحرافات مبكراً',
    },
    {
      id: 'oth-5',
      controlType: 'ppe',
      measureEn: 'Mandate task-specific personal protective equipment and verify proper fit and inspection before use',
      measureAr: 'إلزام استخدام مهمات الوقاية الشخصية المناسبة والتحقق من سلامتها قبل كل استخدام',
      impactEn: 'Provides personal barrier if higher-tier controls are bypassed',
      impactAr: 'يوفر حماية فردية كخط دفاع إضافي',
    },
  ],
};

export function getRecommendedMitigations(
  category: RiskCategory,
  tier: RiskTier
): MitigationPlaybook {
  const controls = CATEGORY_CONTROLS[category] || CATEGORY_CONTROLS.Other;

  if (tier === 'critical') {
    return {
      urgencyEn:
        'STOP WORK REQUIRED (Score 16–25): Suspend activity immediately. Apply Elimination, Substitution, or Engineering controls first, verify on site, then run Post-Control Evaluation until residual score drops below 12 (ideally ≤ 6).',
      urgencyAr:
        'إيقاف فوري للعمل (16–25): أوقف النشاط فوراً، وطبّق الإزالة أو الاستبدال أو التحكم الهندسي أولاً، ثم أجرِ التقييم بعد تطبيق التحكم حتى تنخفض الدرجة المتبقية لأقل من 12 (ويُفضّل ≤ 6).',
      targetHintEn: 'Target residual score after controls: ≤ 6 (Risk acceptable)',
      targetHintAr: 'الدرجة المستهدفة بعد التحكم: ≤ 6 (مقبول)',
      controls,
    };
  }
  if (tier === 'high') {
    return {
      urgencyEn:
        'HIGH PRIORITY (Score 12–15): Implement Engineering and Administrative controls urgently (within 7 days), attach completion proof, and re-evaluate residual risk after applying controls.',
      urgencyAr:
        'أولوية عالية (12–15): نفّذ إجراءات التحكم الهندسي والإداري بصورة عاجلة (خلال 7 أيام)، وأرفق إثبات التنفيذ، ثم قيّم الخطر المتبقي بعد تطبيق التحكم.',
      targetHintEn: 'Target residual score after controls: ≤ 6 (Risk acceptable)',
      targetHintAr: 'الدرجة المستهدفة بعد التحكم: ≤ 6 (مقبول)',
      controls,
    };
  }
  if (tier === 'review') {
    return {
      urgencyEn:
        'REVIEW AT APPROPRIATE TIME (Score 8–10): Strengthen existing Administrative or Engineering controls during scheduled maintenance and re-evaluate after implementation.',
      urgencyAr:
        'مراجعة في الوقت المناسب (8–10): عزّز إجراءات التحكم الإداري أو الهندسي ضمن الجدول الزمني ثم أعد تقييم الخطر بعد التنفيذ.',
      targetHintEn: 'Target residual score after controls: ≤ 6 (Risk acceptable)',
      targetHintAr: 'الدرجة المستهدفة بعد التحكم: ≤ 6 (مقبول)',
      controls,
    };
  }
  return {
    urgencyEn:
      'RISK ACCEPTABLE (Score 1–6): Maintain current controls, monitor compliance during periodic reviews, and re-evaluate only if operating conditions change.',
    urgencyAr:
      'خطر مقبول (1–6): حافظ على تدابير التحكم الحالية مع المتابعة الدورية، وأعد التقييم فقط عند تغيّر ظروف التشغيل.',
    targetHintEn: 'Risk is controlled within acceptable limits (1–6)',
    targetHintAr: 'الخطر تحت السيطرة ضمن الحدود المقبولة (1–6)',
    controls,
  };
}

export type ControlEffectivenessStatus =
  | 'controlled'
  | 'reduced'
  | 'pending_eval'
  | 'unchanged'
  | 'increased';

export interface ControlEffectivenessSummary {
  initialScore: number;
  residualScore: number;
  delta: number; // residual - initial (negative means reduction)
  reductionPercent: number; // positive percentage when reduced
  completedControls: number;
  totalControls: number;
  hasPostControlEval: boolean;
  status: ControlEffectivenessStatus;
}

export function computeControlEffectiveness(
  initialScore: number,
  residualScore: number,
  completedControls: number,
  totalControls: number,
  hasPostControlEval: boolean
): ControlEffectivenessSummary {
  const delta = residualScore - initialScore;
  const reductionPercent =
    initialScore > 0 ? Math.round(((initialScore - residualScore) / initialScore) * 100) : 0;

  let status: ControlEffectivenessStatus;
  if (!hasPostControlEval) {
    status = residualScore <= 6 ? 'controlled' : 'pending_eval';
  } else if (residualScore <= 6) {
    status = 'controlled';
  } else if (delta < 0) {
    status = 'reduced';
  } else if (delta > 0) {
    status = 'increased';
  } else {
    status = 'unchanged';
  }

  return {
    initialScore,
    residualScore,
    delta,
    reductionPercent,
    completedControls,
    totalControls,
    hasPostControlEval,
    status,
  };
}
