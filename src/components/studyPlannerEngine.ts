import { StudyPlan } from '../types';
import { detectArchetypeFromTopic } from './threeVisualizer/modelGenerator';

export const DEFAULT_STUDY_PLAN: StudyPlan = {
  id: 'plan-default',
  subject: 'Molecular Biology & Genetics',
  daysRemaining: 5,
  targetGoal: 'Mastery (A+ Grade)',
  dailyHoursTarget: 3,
  related3DTopic: 'DNA Double Helix',
  createdAt: Date.now() - 3600000,
  dailyMilestones: [
    {
      day: 1,
      title: 'Nucleic Acid Structure & DNA Replication',
      focus: 'Double helix antiparallel strands, Okazaki fragments, DNA polymerase III & I, helicase and topoisomerase mechanisms.',
      estimatedHours: 3,
      completed: true,
      tasks: [
        { id: 'd1-t1', text: 'Inspect antiparallel 5\' to 3\' sugar-phosphate backbone in 3D viewer', completed: true },
        { id: 'd1-t2', text: 'Diagram leading strand vs lagging strand replication fork enzyme kinetics', completed: true },
        { id: 'd1-t3', text: 'Review telomerase activity and end-replication problem in linear chromosomes', completed: true }
      ]
    },
    {
      day: 2,
      title: 'Transcription & RNA Processing',
      focus: 'Promoter motifs (TATA box), RNA Polymerase II, 5\' capping, polyadenylation, and alternative spliceosome splicing.',
      estimatedHours: 3,
      completed: false,
      tasks: [
        { id: 'd2-t1', text: 'Contrast prokaryotic polycistronic mRNA vs eukaryotic monocistronic mRNA', completed: true },
        { id: 'd2-t2', text: 'Memorize spliceosome snRNP mechanisms (U1, U2, U4/U6, U5)', completed: false },
        { id: 'd2-t3', text: 'Calculate mRNA codon reading frame shifts and silent/missense mutations', completed: false }
      ]
    },
    {
      day: 3,
      title: 'Translation & Protein Folding',
      focus: 'Ribosomal A, P, E sites, tRNA charging by aminoacyl-tRNA synthetase, chaperone proteins, and post-translational modification.',
      estimatedHours: 3,
      completed: false,
      tasks: [
        { id: 'd3-t1', text: 'Step through initiation factors (eIFs) and peptide bond formation peptidyl transferase', completed: false },
        { id: 'd3-t2', text: 'Practice 10 codon chart translation questions without error', completed: false },
        { id: 'd3-t3', text: 'Review ubiquitin-proteasome degradation pathways and signal peptides', completed: false }
      ]
    },
    {
      day: 4,
      title: 'Gene Regulation & Epigenetics',
      focus: 'Lac and Trp operons, histone acetylation vs methylation, CpG island DNA methylation, enhancer chromatin looping.',
      estimatedHours: 4,
      completed: false,
      tasks: [
        { id: 'd4-t1', text: 'Graph Lac operon CAP-cAMP and repressor status under all 4 glucose/lactose states', completed: false },
        { id: 'd4-t2', text: 'Review pioneer transcription factors and chromatin remodeling complexes (SWI/SNF)', completed: false },
        { id: 'd4-t3', text: 'Complete active recall flashcards for epigenetic marks', completed: false }
      ]
    },
    {
      day: 5,
      title: 'Final Exam Simulation & High-Yield Active Recall',
      focus: 'Full timed mock exam, weak-spot diagnostic review, formula checks, and confidence consolidation.',
      estimatedHours: 2.5,
      completed: false,
      tasks: [
        { id: 'd5-t1', text: 'Complete mock examination under strict test-day timing conditions', completed: false },
        { id: 'd5-t2', text: 'Audit every incorrect answer with Parthos diagnostic rationale', completed: false },
        { id: 'd5-t3', text: 'Perform 1 Pomodoro session reviewing the high-yield cheat sheet', completed: false }
      ]
    }
  ],
  flashcards: [
    {
      id: 'fc-1',
      question: 'What is the specific enzymatic function of Topoisomerase (Gyrase) during DNA replication?',
      answer: 'Relieves supercoiling and torsional strain ahead of the replication fork by making transient single- or double-strand cuts in the phosphate backbone, allowing untwisting before resealing.',
      hint: 'Prevents DNA tangling ahead of helicase',
      mastered: true
    },
    {
      id: 'fc-2',
      question: 'Why do Okazaki fragments form exclusively on the lagging strand during DNA replication?',
      answer: 'DNA polymerases can only synthesize DNA in the 5\' to 3\' direction. Because the lagging template strand runs 5\' to 3\' toward the fork, synthesis must occur discontinuously away from the fork in short fragments.',
      hint: 'Consider polymerase 5\' to 3\' directional constraint',
      mastered: false
    },
    {
      id: 'fc-3',
      question: 'What are the three core modifications of eukaryotic pre-mRNA before nuclear export?',
      answer: '1. Addition of a 7-methylguanosine 5\' cap\n2. 3\' cleavage and polyadenylation (~200 adenine residues)\n3. Intron removal and exon ligation via the spliceosome.',
      hint: 'Cap, tail, and cut',
      mastered: true
    },
    {
      id: 'fc-4',
      question: 'What is the role of aminoacyl-tRNA synthetase and how does it guarantee translation fidelity?',
      answer: 'It catalyzes the covalent esterification of a specific amino acid to its cognate tRNA in a 2-step ATP-dependent reaction. It features a secondary editing/hydrolytic proofreading pocket that clears mischarged amino acids.',
      hint: 'Two-sieve proofreading mechanism',
      mastered: false
    },
    {
      id: 'fc-5',
      question: 'How does high glucose and high lactose affect transcription of the bacterial Lac Operon?',
      answer: 'Low/basal transcription only. High lactose releases the Lac repressor, but high glucose keeps cAMP low, meaning CAP (catabolite activator protein) is inactive and cannot stimulate strong RNA polymerase binding.',
      hint: 'Check CAP-cAMP activator status',
      mastered: false
    }
  ],
  mockQuestions: [
    {
      id: 'mq-1',
      question: 'Which of the following enzymes catalyzes the formation of phosphodiester bonds between adjacent Okazaki fragments after RNA primers have been replaced?',
      options: [
        'A. DNA Helicase',
        'B. DNA Ligase',
        'C. DNA Polymerase I',
        'D. Primase'
      ],
      answerIndex: 1,
      explanation: 'DNA Ligase seals the single-strand nicks in the phosphodiester backbone between adjacent Okazaki fragments using ATP or NAD+ as a cofactor.'
    },
    {
      id: 'mq-2',
      question: 'A point mutation changes an mRNA codon from UAC (Tyrosine) to UAA. What type of mutation has occurred?',
      options: [
        'A. Silent mutation',
        'B. Missense mutation',
        'C. Nonsense mutation',
        'D. Frameshift mutation'
      ],
      answerIndex: 2,
      explanation: 'UAA is an in-frame stop codon. A mutation generating a premature stop codon is classified as a nonsense mutation, resulting in a truncated, typically non-functional polypeptide.'
    },
    {
      id: 'mq-3',
      question: 'What structural epigenetic modification on histone tails generally correlates with open chromatin (euchromatin) and active gene transcription?',
      options: [
        'A. Histone H3 Lysine 9 Trimethylation (H3K9me3)',
        'B. DNA CpG island hypermethylation',
        'C. Histone Acetylation by HATs (Histone Acetyltransferases)',
        'D. Deacetylation by HDACs'
      ],
      answerIndex: 2,
      explanation: 'Histone Acetyltransferases (HATs) neutralize positive charges on lysine residues, weakening electrostatic attraction between histones and negatively charged DNA, opening chromatin for transcription.'
    }
  ],
  keyConcepts: [
    'Central Dogma: DNA (Replication) -> Transcription -> mRNA -> Translation -> Functional Polypeptide.',
    'Replication Rule: All template reading occurs 3\' -> 5\'; all polynucleotide synthesis occurs strictly 5\' -> 3\'.',
    'Spliceosome Splice Sites: Conserved 5\' GU donor, branch point Adenosine, and 3\' AG acceptor splice junction.',
    'Wobble Hypothesis: Non-standard base pairing at the 3rd codon base (5\' of tRNA anticodon) allows 1 tRNA to recognize multiple synonymous codons.'
  ],
  notes: `Parthos Strategic Examination Recommendation:
- Focus first on Day 1 and Day 2 enzyme kinetics, as these comprise ~45% of standard exam problems.
- Master the Okazaki discontinuous synthesis diagrams.
- Use 25-minute Pomodoro focus blocks to prevent cognitive fatigue.`
};

export async function generateStudyPlanWithAI(
  subject: string,
  daysRemaining: number,
  targetGoal: string = 'Mastery (A+ Grade)'
): Promise<StudyPlan> {
  const safeDays = Math.max(1, Math.min(60, daysRemaining));

  try {
    const res = await fetch('/api/gemini/study-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, daysRemaining: safeDays, targetGoal })
    });

    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }

    const parsed = await res.json();

    return {
      id: `plan-${Date.now()}`,
      subject: parsed.subject || subject,
      daysRemaining: safeDays,
      targetGoal: parsed.targetGoal || targetGoal,
      dailyHoursTarget: parsed.dailyHoursTarget || 3,
      related3DTopic: parsed.related3DTopic || subject,
      createdAt: Date.now(),
      dailyMilestones: Array.isArray(parsed.dailyMilestones) && parsed.dailyMilestones.length > 0
        ? parsed.dailyMilestones.map((m: any, i: number) => ({
            day: m.day || i + 1,
            title: m.title || `Day ${i + 1} Revision`,
            focus: m.focus || `Key topics for Day ${i + 1}`,
            estimatedHours: m.estimatedHours || 3,
            completed: false,
            tasks: Array.isArray(m.tasks)
              ? m.tasks.map((t: any, tIdx: number) => ({
                  id: t.id || `d${i + 1}-t${tIdx + 1}`,
                  text: typeof t === 'string' ? t : t.text || `Task ${tIdx + 1}`,
                  completed: false
                }))
              : [{ id: `d${i + 1}-t1`, text: `Review syllabus notes for Day ${i + 1}`, completed: false }]
          }))
        : DEFAULT_STUDY_PLAN.dailyMilestones.slice(0, safeDays),
      flashcards: Array.isArray(parsed.flashcards) && parsed.flashcards.length > 0
        ? parsed.flashcards.map((f: any, i: number) => ({
            id: f.id || `fc-${i + 1}`,
            question: f.question || 'Concept Question',
            answer: f.answer || 'Answer explanation',
            hint: f.hint,
            mastered: false
          }))
        : DEFAULT_STUDY_PLAN.flashcards,
      mockQuestions: Array.isArray(parsed.mockQuestions) && parsed.mockQuestions.length > 0
        ? parsed.mockQuestions.map((q: any, i: number) => ({
            id: q.id || `mq-${i + 1}`,
            question: q.question || 'Question',
            options: Array.isArray(q.options) && q.options.length >= 2 ? q.options : ['A. True', 'B. False'],
            answerIndex: typeof q.answerIndex === 'number' ? q.answerIndex : 0,
            explanation: q.explanation || 'Detailed answer explanation.'
          }))
        : DEFAULT_STUDY_PLAN.mockQuestions,
      keyConcepts: Array.isArray(parsed.keyConcepts) ? parsed.keyConcepts : DEFAULT_STUDY_PLAN.keyConcepts,
      notes: parsed.notes || `Parthos Strategic Directive: Maintain disciplined focus sessions across all ${safeDays} days.`
    };
  } catch (err) {
    console.warn("AI Study Plan generation fallback:", err);
    // Return customized fallback based on subject and days
    return {
      id: `plan-${Date.now()}`,
      subject,
      daysRemaining: safeDays,
      targetGoal,
      dailyHoursTarget: 3,
      related3DTopic: subject,
      createdAt: Date.now(),
      dailyMilestones: Array.from({ length: safeDays }, (_, i) => ({
        day: i + 1,
        title: i === 0 ? 'Diagnostic Foundations & Core Syllabus' : i === safeDays - 1 ? 'Final Comprehensive Review & Timed Mock Exam' : `Module ${i + 1}: High-Yield Topics`,
        focus: `Systematic review of core principles, problem sets, and key equations for ${subject}.`,
        estimatedHours: 3,
        completed: false,
        tasks: [
          { id: `d${i + 1}-t1`, text: `Review chapter summaries and lecture notes for Topic ${i + 1}`, completed: false },
          { id: `d${i + 1}-t2`, text: `Work through 15 practice problems under timed conditions`, completed: false },
          { id: `d${i + 1}-t3`, text: `Review flashcards and commit key definitions to memory`, completed: false }
        ]
      })),
      flashcards: DEFAULT_STUDY_PLAN.flashcards,
      mockQuestions: DEFAULT_STUDY_PLAN.mockQuestions,
      keyConcepts: [
        `Master fundamental definitions and formulas for ${subject}.`,
        'Apply active recall testing rather than passive re-reading.',
        'Target weak areas identified during initial diagnostic review.'
      ],
      notes: `Parthos Note: With ${safeDays} days remaining, prioritize active recall and practice questions over passive reading, sir.`
    };
  }
}
