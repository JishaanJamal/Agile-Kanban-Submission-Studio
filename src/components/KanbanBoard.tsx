import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Camera,
  Download,
  Maximize2,
  Minimize2,
  Plus,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AVAILABLE_LABELS,
  KANBAN_COLUMNS,
} from '../data/defaultProject';
import {
  ColumnId,
  ExportFormat,
  ProjectState,
  StoryLabel,
  TaskLens,
  UserStory,
} from '../types/agile';

interface KanbanBoardProps {
  project: ProjectState;
  activeLens: TaskLens;
  onChangeLens: (lens: TaskLens) => void;
  onSelectStory: (story: UserStory) => void;
  onCreateStory: (defaultColumn?: ColumnId) => void;
  onMoveStory: (storyId: string, targetColumn: ColumnId) => void;
  onExportScreenshot: (
    taskNumber: number,
    baseName: string,
    lens: TaskLens,
    format: ExportFormat
  ) => void;
  onOpenSettings: () => void;
  onAssignAllToUser: () => void;
  onAssignAllToSprint: () => void;
  screenshotMode: boolean;
  onToggleScreenshotMode: () => void;
}

const LENS_OPTIONS: {
  id: TaskLens;
  label: string;
  taskNumber: number;
  baseName: string;
  hint: string;
}[] = [
  {
    id: 'none',
    label: 'Board Overview',
    taskNumber: 1,
    baseName: '01-kanban-board',
    hint: 'Task 1 (1 pt): All 5 Kanban columns visible with populated stories.',
  },
  {
    id: 'task-2',
    label: 'Task 2: Labels',
    taskNumber: 2,
    baseName: '02-product-backlog',
    hint: 'Task 2 (2 pts): Every story across all 5 columns has labels applied.',
  },
  {
    id: 'task-4',
    label: 'Task 4: Tech Debt',
    taskNumber: 4,
    baseName: '04-labeled-technical-debt',
    hint: 'Task 4 (2 pts): Requirements #9 and #10 are labeled as technical debt.',
  },
  {
    id: 'task-5',
    label: 'Task 5: Sprint',
    taskNumber: 5,
    baseName: '05-sprint-created',
    hint: 'Task 5 (2 pts): Sprint or Milestone created with a clear, meaningful title.',
  },
  {
    id: 'task-6',
    label: 'Task 6: Estimates',
    taskNumber: 6,
    baseName: '06-estimate-assigned',
    hint: 'Task 6 (2 pts): Story point estimates assigned across In Progress and Done.',
  },
  {
    id: 'task-7',
    label: 'Task 7: Assignee',
    taskNumber: 7,
    baseName: '07-assigned-yourself',
    hint: 'Task 7 (2 pts): All stories assigned to your GitHub username.',
  },
  {
    id: 'task-8',
    label: 'Task 8: Sprint Link',
    taskNumber: 8,
    baseName: '08-sprint-assigned',
    hint: 'Task 8 (2 pts): Sprint assigned to all stories across In Progress and Done.',
  },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  project,
  activeLens,
  onChangeLens,
  onSelectStory,
  onCreateStory,
  onMoveStory,
  onExportScreenshot,
  onOpenSettings,
  onAssignAllToUser,
  onAssignAllToSprint,
  screenshotMode,
  onToggleScreenshotMode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [labelFilter, setLabelFilter] = useState<StoryLabel | 'all'>('all');
  const [draggedStoryId, setDraggedStoryId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ColumnId | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [avatarError, setAvatarError] = useState(false);

  const activeLensConfig =
    LENS_OPTIONS.find((l) => l.id === activeLens) ?? LENS_OPTIONS[0];

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return project.stories.filter((story) => {
      if (labelFilter !== 'all' && !story.labels.includes(labelFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        story.title.toLowerCase().includes(q) ||
        `#${story.number}`.includes(q) ||
        story.labels.some((l) => l.toLowerCase().includes(q)) ||
        (story.assignee ?? '').toLowerCase().includes(q)
      );
    });
  }, [project.stories, searchQuery, labelFilter]);

  const totalBoardPoints = useMemo(
    () => project.stories.reduce((acc, s) => acc + (s.estimate ?? 0), 0),
    [project.stories]
  );

  const unassignedCount = useMemo(
    () =>
      project.stories.filter(
        (s) => !s.assignee || s.assignee.trim() !== project.githubUsername.trim()
      ).length,
    [project.stories, project.githubUsername]
  );

  const unsprintedCount = useMemo(
    () =>
      project.stories.filter(
        (s) => !s.sprint || s.sprint !== project.sprint.title
      ).length,
    [project.stories, project.sprint.title]
  );

  const handleDragStart = (e: React.DragEvent, storyId: string) => {
    setDraggedStoryId(storyId);
    e.dataTransfer.setData('text/plain', storyId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, colId: ColumnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleDrop = (e: React.DragEvent, colId: ColumnId) => {
    e.preventDefault();
    const storyId = e.dataTransfer.getData('text/plain') || draggedStoryId;
    if (storyId) {
      onMoveStory(storyId, colId);
    }
    setDraggedStoryId(null);
    setDragOverColumn(null);
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (name.slice(0, 2) || 'AG').toUpperCase();
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Clean Sprint Header Strip — always visible, crisp in both normal and Screenshot Mode */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-white border-b border-slate-200 transition-colors ${
          activeLens === 'task-5'
            ? 'ring-2 ring-inset ring-blue-600 bg-blue-50/40'
            : ''
        }`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">
              {project.sprint.title || 'Untitled Sprint'}
            </h1>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-xs text-slate-600">
              {project.githubUsername}/{project.repoName}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {project.sprint.startDate} to {project.sprint.endDate}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Day {project.sprint.currentDay} of {project.sprint.durationDays}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.stories.length} stories</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-medium text-slate-700">
              {totalBoardPoints} pts total
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!screenshotMode && (
            <>
              <button
                type="button"
                onClick={onOpenSettings}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Edit Sprint & Profile
              </button>
              <button
                type="button"
                onClick={() => onCreateStory('product-backlog')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Story
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onToggleScreenshotMode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            title={
              screenshotMode
                ? 'Exit clean screenshot mode'
                : 'Hide chrome for manual OS screenshots'
            }
          >
            {screenshotMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                Exit Clean View
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                Clean View
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Toolbar: Search, Label Filter, Task Lens Selector, and Export Action */}
      {!screenshotMode && (
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Search + Label filter */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter stories or #ID..."
                  aria-label="Filter stories"
                  className="pl-8 pr-7 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 w-52"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear filter"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={labelFilter}
                onChange={(e) =>
                  setLabelFilter(e.target.value as StoryLabel | 'all')
                }
                aria-label="Filter by label"
                className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="all">All Labels</option>
                {AVAILABLE_LABELS.map((lbl) => (
                  <option key={lbl.id} value={lbl.id}>
                    {lbl.label}
                  </option>
                ))}
              </select>

              {unassignedCount > 0 && (
                <button
                  type="button"
                  onClick={onAssignAllToUser}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100 transition-colors whitespace-nowrap"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Assign {unassignedCount} to @{project.githubUsername}
                </button>
              )}

              {unsprintedCount > 0 && (
                <button
                  type="button"
                  onClick={onAssignAllToSprint}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100 transition-colors whitespace-nowrap"
                >
                  Link {unsprintedCount} to Sprint
                </button>
              )}
            </div>

            {/* Direct Screenshot Exporter for Active Task Lens */}
            <div className="flex items-center gap-2 shrink-0">
              <div
                className="inline-flex items-center bg-slate-200/70 p-0.5 rounded-md"
                role="group"
                aria-label="Screenshot format"
              >
                <button
                  type="button"
                  onClick={() => setExportFormat('png')}
                  className={`px-2 py-1 text-xs font-mono rounded transition-colors ${
                    exportFormat === 'png'
                      ? 'bg-white text-slate-900 shadow-xs font-medium'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  .png
                </button>
                <button
                  type="button"
                  onClick={() => setExportFormat('jpeg')}
                  className={`px-2 py-1 text-xs font-mono rounded transition-colors ${
                    exportFormat === 'jpeg'
                      ? 'bg-white text-slate-900 shadow-xs font-medium'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  .jpeg
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  onExportScreenshot(
                    activeLensConfig.taskNumber,
                    activeLensConfig.baseName,
                    activeLensConfig.id,
                    exportFormat
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-blue-700" />
                Save{' '}
                <span className="font-mono">
                  {activeLensConfig.baseName}.{exportFormat}
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Grading Task Lens Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-xs font-medium text-slate-500 mr-1.5 inline-flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 text-slate-400" />
                Capture Lens:
              </span>
              {LENS_OPTIONS.map((opt) => {
                const isActive =
                  activeLens === opt.id ||
                  (activeLens === 'task-1' && opt.id === 'none');
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeLens(opt.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-600">{activeLensConfig.hint}</p>
          </div>
        </div>
      )}

      {/* 5-Column Kanban Viewport */}
      <div className="flex-1 overflow-x-auto overflow-y-auto p-6 kanban-scroll bg-slate-50/70">
        <div className="grid grid-cols-5 gap-4 min-w-[1160px] items-start">
          {KANBAN_COLUMNS.map((col) => {
            const colStories = filteredStories.filter(
              (s) => s.column === col.id
            );
            const colPoints = colStories.reduce(
              (sum, s) => sum + (s.estimate ?? 0),
              0
            );
            const isDropTarget = dragOverColumn === col.id;
            const highlightColumnForTask6Or8 =
              (activeLens === 'task-6' || activeLens === 'task-8') &&
              (col.id === 'in-progress' || col.id === 'done');

            return (
              <section
                key={col.id}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => handleDrop(e, col.id)}
                aria-label={col.title}
                className={`flex flex-col rounded-lg border transition-colors min-h-[540px] ${
                  isDropTarget
                    ? 'bg-blue-50/60 border-blue-400'
                    : highlightColumnForTask6Or8
                      ? 'bg-slate-100/90 border-blue-500 ring-1 ring-blue-500/30'
                      : 'bg-slate-100/80 border-slate-200/90'
                }`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between gap-2 px-3.5 py-3 border-b border-slate-200/80">
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-slate-900 truncate">
                      {col.title}
                    </h2>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                      <span>{colStories.length} items</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{colPoints} pts</span>
                    </div>
                  </div>
                  {!screenshotMode && (
                    <button
                      type="button"
                      onClick={() => onCreateStory(col.id)}
                      aria-label={`Add story to ${col.title}`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded transition-colors shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Story Cards */}
                <div className="flex-1 p-2.5 space-y-2.5">
                  {colStories.length === 0 ? (
                    <div className="py-10 px-3 text-center border border-dashed border-slate-300 rounded-md">
                      <p className="text-xs text-slate-500">
                        No stories in {col.title}
                      </p>
                      {!screenshotMode && (
                        <button
                          type="button"
                          onClick={() => onCreateStory(col.id)}
                          className="mt-2 text-xs font-medium text-blue-700 hover:underline"
                        >
                          Add story here
                        </button>
                      )}
                    </div>
                  ) : (
                    colStories.map((story) => {
                      const isReq9Or10 =
                        story.requirementNum === 9 ||
                        story.requirementNum === 10 ||
                        story.number === 9 ||
                        story.number === 10;
                      const highlightCard =
                        (activeLens === 'task-4' && isReq9Or10) ||
                        (activeLens === 'task-6' &&
                          (col.id === 'in-progress' || col.id === 'done')) ||
                        (activeLens === 'task-8' &&
                          (col.id === 'in-progress' || col.id === 'done'));

                      const isMissingLabel = story.labels.length === 0;
                      const isMissingEstimate =
                        (col.id === 'in-progress' || col.id === 'done') &&
                        (story.estimate === null || story.estimate <= 0);
                      const isUnassigned =
                        !story.assignee ||
                        story.assignee !== project.githubUsername;
                      const isMissingSprint =
                        !story.sprint || story.sprint !== project.sprint.title;

                      return (
                        <article
                          key={story.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, story.id)}
                          onClick={() => onSelectStory(story)}
                          className={`group bg-white rounded-md border p-3.5 transition-all cursor-pointer select-none ${
                            draggedStoryId === story.id ? 'opacity-50' : ''
                          } ${
                            highlightCard
                              ? 'border-blue-600 ring-1 ring-blue-600/30'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {/* Primary Title Row (leads directly with title, clean mono issue number) */}
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-[13px] font-semibold leading-snug text-slate-900 group-hover:text-blue-700 transition-colors">
                              {story.title}
                            </h3>
                            <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                              #{story.number}
                            </span>
                          </div>

                          {/* Labels Row — flat semantic swatches (no glossy rounded-full pills) */}
                          <div
                            className={`mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 ${
                              activeLens === 'task-2' ||
                              (activeLens === 'task-4' && isReq9Or10)
                                ? 'p-1 -mx-1 rounded bg-blue-50/70 ring-1 ring-blue-500/40'
                                : ''
                            }`}
                          >
                            {isMissingLabel ? (
                              <span className="text-[11px] font-medium text-red-700">
                                Missing label
                              </span>
                            ) : (
                              story.labels.map((labelId) => {
                                const def = AVAILABLE_LABELS.find(
                                  (l) => l.id === labelId
                                );
                                return (
                                  <span
                                    key={labelId}
                                    className="inline-flex items-center gap-1.5 text-[11px] font-medium"
                                    style={{ color: def?.text ?? '#334155' }}
                                  >
                                    <span
                                      className="w-2 h-2 rounded-[2px] shrink-0"
                                      style={{
                                        backgroundColor:
                                          def?.swatch ?? '#64748B',
                                      }}
                                    />
                                    {labelId}
                                  </span>
                                );
                              })
                            )}
                          </div>

                          {/* Sprint / Milestone Line */}
                          <div
                            className={`mt-2.5 text-[11px] truncate ${
                              activeLens === 'task-8' || activeLens === 'task-5'
                                ? 'px-1.5 py-0.5 -mx-1.5 rounded bg-blue-50 text-blue-900 font-medium ring-1 ring-blue-500/40'
                                : isMissingSprint
                                  ? 'text-red-700 font-medium'
                                  : 'text-slate-500'
                            }`}
                            title={story.sprint ?? 'No Sprint Assigned'}
                          >
                            {story.sprint
                              ? story.sprint
                              : 'Unassigned sprint'}
                          </div>

                          {/* Hairline Footer: Story Points Estimate & Assignee */}
                          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                            {/* Story Point Estimate */}
                            <div
                              className={`font-mono text-xs tabular-nums ${
                                activeLens === 'task-6' &&
                                (col.id === 'in-progress' || col.id === 'done')
                                  ? 'px-1.5 py-0.5 -ml-1.5 rounded bg-blue-50 text-blue-900 font-semibold ring-1 ring-blue-500/40'
                                  : isMissingEstimate
                                    ? 'text-red-700 font-medium'
                                    : 'text-slate-700 font-medium'
                              }`}
                            >
                              {story.estimate !== null
                                ? `${story.estimate} pts`
                                : 'No est.'}
                            </div>

                            {/* Assignee */}
                            <div
                              className={`flex items-center gap-1.5 min-w-0 ${
                                activeLens === 'task-7'
                                  ? 'px-1.5 py-0.5 -mr-1.5 rounded bg-blue-50 text-blue-900 ring-1 ring-blue-500/40'
                                  : ''
                              }`}
                            >
                              {story.assignee ? (
                                <>
                                  {!avatarError && project.avatarUrl ? (
                                    <img
                                      src={project.avatarUrl}
                                      alt={project.displayName}
                                      referrerPolicy="no-referrer"
                                      onError={() => setAvatarError(true)}
                                      className="w-5 h-5 rounded-full object-cover border border-slate-200 shrink-0"
                                    />
                                  ) : (
                                    <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[10px] font-semibold inline-flex items-center justify-center shrink-0">
                                      {getInitials(project.displayName)}
                                    </span>
                                  )}
                                  <span
                                    className={`font-mono text-[11px] truncate max-w-[100px] ${
                                      isUnassigned
                                        ? 'text-amber-700'
                                        : 'text-slate-700'
                                    }`}
                                  >
                                    @{story.assignee}
                                  </span>
                                </>
                              ) : (
                                <span className="text-[11px] font-medium text-red-700">
                                  Unassigned
                                </span>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
