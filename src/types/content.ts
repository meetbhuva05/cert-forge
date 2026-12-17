export type {
  Certification,
  Domain,
  Scenario,
  Question,
  QuestionType,
  Difficulty,
  Exam,
  Exhibit,
  Reference,
  StudyGuide,
  QuestionOption,
} from "@/lib/validation/schemas";
/** Selected option ids. Matching answers are encoded as "itemId:targetId". */
export type Answer = string[];
