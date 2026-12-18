import {
  certificationSchema,
  domainSchema,
  examSchema,
  questionSchema,
  scenarioSchema,
  studyGuideSchema,
} from "./schemas";
import type { Certification, Domain, Exam, Question, Scenario, StudyGuide } from "./schemas";
import type { z } from "zod";

export interface ContentBundle {
  certification: unknown;
  domains: unknown[];
  scenarios: unknown[];
  questions: unknown[];
  exams: unknown[];
  studyGuides: unknown[];
}

function parseAll<T>(schema: z.ZodType<T>, items: unknown[], label: string, errors: string[]): T[] {
  return items.flatMap((item, index) => {
    const result = schema.safeParse(item);
    if (result.success) return [result.data];
    const name =
      (item as { id?: string; slug?: string })?.id ?? (item as { slug?: string })?.slug ?? `#${index}`;
    for (const issue of result.error.issues)
      errors.push(`${label} ${name}: ${issue.path.join(".")} ${issue.message}`);
    return [];
  });
}

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

export function validateContent(bundle: ContentBundle): string[] {
  const errors: string[] = [];
  const [cert] = parseAll<Certification>(
    certificationSchema,
    [bundle.certification],
    "certification",
    errors,
  );
  const domains = parseAll<Domain>(domainSchema, bundle.domains, "domain", errors);
  const scenarios = parseAll<Scenario>(scenarioSchema, bundle.scenarios, "scenario", errors);
  const questions = parseAll<Question>(questionSchema, bundle.questions, "question", errors);
  const exams = parseAll<Exam>(examSchema, bundle.exams, "exam", errors);
  const guides = parseAll<StudyGuide>(studyGuideSchema, bundle.studyGuides, "study guide", errors);
  if (!cert) return errors;

  for (const [label, ids] of [
    ["question", questions.map((q) => q.id)],
    ["exam", exams.map((e) => e.id)],
    ["scenario", scenarios.map((s) => s.id)],
    ["domain", domains.map((d) => d.id)],
    ["study guide", guides.map((g) => g.slug)],
  ] as const) {
    for (const dup of duplicates([...ids])) errors.push(`duplicate ${label} id: ${dup}`);
  }

  const weightTotal = domains.reduce((sum, d) => sum + d.weight, 0);
  if (weightTotal !== 100) errors.push(`domain weights total ${weightTotal}, expected 100`);

  const domainById = new Map(domains.map((d) => [d.id, d]));
  const scenarioIds = new Set(scenarios.map((s) => s.id));
  const questionById = new Map(questions.map((q) => [q.id, q]));

  for (const q of questions) {
    const at = `question ${q.id}:`;
    if (q.certificationId !== cert.id) errors.push(`${at} unknown certification ${q.certificationId}`);
    const domain = domainById.get(q.domainId);
    if (!domain) errors.push(`${at} invalid domain ${q.domainId}`);
    else if (!domain.objectives.some((o) => o.id === q.objectiveId))
      errors.push(`${at} invalid objective ${q.objectiveId}`);
    if (q.scenarioId && !scenarioIds.has(q.scenarioId)) errors.push(`${at} missing scenario ${q.scenarioId}`);
    if (!cert.questionTypes.includes(q.type))
      errors.push(`${at} type ${q.type} is not enabled for ${cert.code}`);

    if (q.type === "matching") {
      const itemIds = q.items.map((i) => i.id);
      const targetIds = new Set(q.targets.map((t) => t.id));
      for (const dup of duplicates([...itemIds, ...q.targets.map((t) => t.id)]))
        errors.push(`${at} duplicate id ${dup}`);
      for (const itemId of itemIds) if (!q.matches[itemId]) errors.push(`${at} item ${itemId} has no match`);
      for (const [itemId, targetId] of Object.entries(q.matches)) {
        if (!itemIds.includes(itemId) || !targetIds.has(targetId))
          errors.push(`${at} invalid match ${itemId}:${targetId}`);
      }
    } else {
      const optionIds = q.options.map((o) => o.id);
      for (const dup of duplicates(optionIds)) errors.push(`${at} duplicate option id ${dup}`);
      for (const dup of duplicates(q.correctOptionIds)) errors.push(`${at} duplicate correct answer ${dup}`);
      for (const c of q.correctOptionIds)
        if (!optionIds.includes(c)) errors.push(`${at} invalid answer reference ${c}`);
      if (q.type === "multiple" && q.correctOptionIds.length >= q.options.length)
        errors.push(`${at} needs at least one incorrect option`);
    }
  }

  for (const exam of exams) {
    const at = `exam ${exam.id}:`;
    if (exam.certificationId !== cert.id) errors.push(`${at} unknown certification ${exam.certificationId}`);
    const version = cert.examVersions.find((v) => v.guideVersion === exam.guideVersion);
    if (!version) errors.push(`${at} unknown exam guide version ${exam.guideVersion}`);
    if (exam.draw) {
      if (exam.questionIds.length) errors.push(`${at} a drawn exam must not list questions`);
      if (exam.draw.count !== exam.questionCount)
        errors.push(`${at} draws ${exam.draw.count} questions but declares ${exam.questionCount}`);
      if (exam.isFullLength) errors.push(`${at} a drawn exam cannot be marked full-length`);
      const published = questions.filter((q) => q.status === "published");
      if (published.length < exam.draw.count)
        errors.push(`${at} draws ${exam.draw.count} but only ${published.length} questions are published`);
      for (const d of domains)
        if (!published.some((q) => q.domainId === d.id))
          errors.push(`${at} domain ${d.id} has no published question`);
      continue;
    }
    if (exam.questionIds.length === 0) errors.push(`${at} lists no questions`);
    if (exam.questionIds.length !== exam.questionCount)
      errors.push(`${at} declares ${exam.questionCount} questions but lists ${exam.questionIds.length}`);
    if (version && exam.isFullLength && exam.questionCount !== version.questionCount)
      errors.push(`${at} full-length exams need ${version.questionCount} questions`);
    for (const dup of duplicates(exam.questionIds)) errors.push(`${at} duplicate question ${dup}`);
    for (const qid of exam.questionIds) {
      const q = questionById.get(qid);
      if (!q) errors.push(`${at} unknown question ${qid}`);
      else if (exam.status === "published" && q.status !== "published")
        errors.push(`${at} includes unpublished question ${qid}`);
    }
  }

  const slugs = new Set(guides.filter((g) => g.status === "published").map((g) => g.slug));
  for (const g of guides) {
    const at = `study guide ${g.slug}:`;
    for (const d of g.domainIds) if (!domainById.has(d)) errors.push(`${at} invalid domain ${d}`);
    for (const r of g.related) if (!slugs.has(r)) errors.push(`${at} related guide ${r} is not published`);
  }
  return errors;
}
