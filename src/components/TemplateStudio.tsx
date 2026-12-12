import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { DEFAULT_USER_STORY_TEMPLATE } from '../data/defaultProject';
import { ProjectState } from '../types/agile';
import { validateUserStoryTemplate } from '../utils/rubricAudit';

interface TemplateStudioProps {
  project: ProjectState;
  onUpdateTemplate: (template: string) => void;
  onUpdateRepoUrl: (url: string) => void;
}

export const TemplateStudio: React.FC<TemplateStudioProps> = ({
  project,
  onUpdateTemplate,
  onUpdateRepoUrl,
}) => {
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedGit, setCopiedGit] = useState(false);

  const validation = validateUserStoryTemplate(
    project.userStoryTemplate,
    project.submittedRepoUrl
  );

  const pointsEarned =
    (validation.hasValidGithubUrl && validation.hasTemplatePath ? 1 : 0) +
    (validation.hasUserStoryFormat ? 2 : 0) +
    (validation.hasGherkinFormat ? 2 : 0);

  const gitCommands = `mkdir -p .github/ISSUE_TEMPLATE
# Save the downloaded user-story.md into .github/ISSUE_TEMPLATE/user-story.md
git add .github/ISSUE_TEMPLATE/user-story.md
git commit -m "Add Agile user story issue template with Gherkin criteria"
git push origin main`;

  const copyText = async (
    text: string,
    setter: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([project.userStoryTemplate], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'user-story.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleUseCanonicalUrl = () => {
    onUpdateRepoUrl(
      `https://github.com/${project.githubUsername}/${project.repoName}/blob/main/.github/ISSUE_TEMPLATE/user-story.md`
    );
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-50/70">
      <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Task 3: User Story Issue Template
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              Configure and verify your{' '}
              <span className="font-mono text-xs text-slate-800">
                .github/ISSUE_TEMPLATE/user-story.md
              </span>{' '}
              file and public GitHub repository URL before submission.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => copyText(project.userStoryTemplate, setCopiedTemplate)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              {copiedTemplate ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Copied Markdown
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Markdown
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download user-story.md
            </button>
          </div>
        </div>

        {/* Repository URL Input & Checker */}
        <section className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label
              htmlFor="repo-url-input"
              className="text-sm font-semibold text-slate-900"
            >
              Public GitHub Template URL (Submit for Task 3)
            </label>
            <button
              type="button"
              onClick={handleUseCanonicalUrl}
              className="text-xs font-medium text-blue-700 hover:underline"
            >
              Auto-fill from profile (@{project.githubUsername}/{project.repoName})
            </button>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <input
              id="repo-url-input"
              type="url"
              value={project.submittedRepoUrl}
              onChange={(e) => onUpdateRepoUrl(e.target.value)}
              placeholder="https://github.com/username/agile-final-project/blob/main/.github/ISSUE_TEMPLATE/user-story.md"
              className="flex-1 min-w-0 px-3 py-2 text-xs font-mono text-slate-900 bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
            <button
              type="button"
              onClick={() => copyText(project.submittedRepoUrl, setCopiedUrl)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy URL
                </>
              )}
            </button>
            <a
              href={
                validation.hasValidGithubUrl
                  ? project.submittedRepoUrl
                  : 'https://github.com'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open
            </a>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span
              className={
                validation.hasValidGithubUrl
                  ? 'text-emerald-700 font-medium'
                  : 'text-red-700 font-medium'
              }
            >
              {validation.hasValidGithubUrl
                ? 'Valid GitHub domain'
                : 'Enter a valid https://github.com/... URL'}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span
              className={
                validation.hasTemplatePath
                  ? 'text-emerald-700 font-medium'
                  : 'text-red-700 font-medium'
              }
            >
              {validation.hasTemplatePath
                ? 'Contains .github/ISSUE_TEMPLATE/user-story.md'
                : 'URL must end with .github/ISSUE_TEMPLATE/user-story.md'}
            </span>
          </div>
        </section>

        {/* Two-column Editor + Live Rubric Audit */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Markdown Editor */}
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2 min-w-0">
                <FileCode2 className="w-4 h-4 text-slate-500 shrink-0" />
                <span className="font-mono text-xs font-medium text-slate-800 truncate">
                  .github/ISSUE_TEMPLATE/user-story.md
                </span>
              </div>
              <button
                type="button"
                onClick={() => onUpdateTemplate(DEFAULT_USER_STORY_TEMPLATE)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Template
              </button>
            </div>
            <textarea
              value={project.userStoryTemplate}
              onChange={(e) => onUpdateTemplate(e.target.value)}
              spellCheck={false}
              rows={20}
              aria-label="User story Markdown template editor"
              className="w-full p-4 font-mono text-xs leading-relaxed text-slate-900 bg-white focus:outline-none resize-y"
            />
          </section>

          {/* Right Panel: Live 5-Point Task 3 Breakdown + Git CLI Helper */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="flex items-baseline justify-between pb-3 border-b border-slate-200">
                <h2 className="text-sm font-semibold text-slate-900">
                  Task 3 Grading Criteria
                </h2>
                <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                  {pointsEarned} / 5 pts
                </span>
              </div>

              <ul className="divide-y divide-slate-100 mt-1">
                <li className="py-3.5 flex items-start gap-3">
                  {validation.hasValidGithubUrl && validation.hasTemplatePath ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        Repository Path & File
                      </p>
                      <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                        {validation.hasValidGithubUrl &&
                        validation.hasTemplatePath
                          ? '1 / 1 pt'
                          : '0 / 1 pt'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Public GitHub repo contains{' '}
                      <span className="font-mono">
                        .github/ISSUE_TEMPLATE/user-story.md
                      </span>
                      .
                    </p>
                  </div>
                </li>

                <li className="py-3.5 flex items-start gap-3">
                  {validation.hasUserStoryFormat ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        User Story Format
                      </p>
                      <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                        {validation.hasUserStoryFormat ? '2 / 2 pts' : '0 / 2 pts'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Requires &ldquo;As a [role], I need [function], So that
                      [benefit].&rdquo;
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] font-mono">
                      <span
                        className={
                          validation.hasAsA
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }
                      >
                        As a: {validation.hasAsA ? 'OK' : 'Missing'}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span
                        className={
                          validation.hasINeed
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }
                      >
                        I need: {validation.hasINeed ? 'OK' : 'Missing'}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span
                        className={
                          validation.hasSoThat
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }
                      >
                        So that: {validation.hasSoThat ? 'OK' : 'Missing'}
                      </span>
                    </div>
                  </div>
                </li>

                <li className="py-3.5 flex items-start gap-3">
                  {validation.hasGherkinFormat ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        Gherkin Acceptance Criteria
                      </p>
                      <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                        {validation.hasGherkinFormat ? '2 / 2 pts' : '0 / 2 pts'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Requires &ldquo;Given [context], When [action], Then
                      [outcome].&rdquo;
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] font-mono">
                      <span
                        className={
                          validation.hasGiven
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }
                      >
                        Given: {validation.hasGiven ? 'OK' : 'Missing'}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span
                        className={
                          validation.hasWhen
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }
                      >
                        When: {validation.hasWhen ? 'OK' : 'Missing'}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span
                        className={
                          validation.hasThen
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }
                      >
                        Then: {validation.hasThen ? 'OK' : 'Missing'}
                      </span>
                    </div>
                  </div>
                </li>
              </ul>
            </section>

            {/* Quick Git Push Reference */}
            <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
                <div className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-slate-500" />
                  <h3 className="text-xs font-semibold text-slate-900">
                    Push to GitHub ({project.repoName})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(gitCommands, setCopiedGit)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  {copiedGit ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 font-mono text-[11px] leading-relaxed text-slate-800 overflow-x-auto bg-white">
                {gitCommands}
              </pre>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
