/** An error from the theme API. */
export interface Problem {
  error: string;
  message: string;
  issues: { path: string; message: string }[];
}

/** One line for an alert: the message, then each issue with its path. */
export const describeProblem = (problem: Problem): string =>
  [problem.message, ...problem.issues.map((issue) => `${issue.path}: ${issue.message}`)].join(' ');
