import type { FlipbookTextPage } from '../model/text-layer';
/**
 * @license FlipbookEngine
 * Copyright (c) 2026 Murat Dogan
 *
 * AGPL-3.0-or-later with the attribution exception (LICENSE-EXCEPTION.md),
 * or a Commercial License (COMMERCIAL_LICENSE.md).
 */
import { signal, computed, type Signal, type ReadonlySignal } from '@preact/signals-core';
import type { FlipbookThemeMode } from '../theme/theme';
import type { NormalizedFlipbookPage } from '../model/pages';
import { normalizeFlipbookToc, type FlipbookTocEntry } from '../model/toc';
import type { FlipbookEngineOptions } from '../engine';
import type { PartialFlipbookMessages } from '../i18n/service';
import type { FlipbookSearchResult } from '../model/search';
import type { FlipbookSearchProgress } from '../model/backend';
import type { FlipbookHotspot } from '../model/hotspots';
import { normalizeNoteColors, normalizeNoteGroups, normalizeSearchHighlightStyle, type FlipbookAnnotation, type FlipbookNoteColor, type FlipbookNoteGroup, type FlipbookSearchHighlightStyle } from '../model/annotations';
import type { FlipbookNoteDocument, FlipbookNoteEditorFactory } from '../model/note-editor';
import type { FlipbookDrawingToolName, FlipbookDrawingToolState, FlipbookStroke } from '../model/drawings';

export type FlipState = 'read' | 'fold_corner' | 'flipping';
export type Orientation = 'landscape' | 'portrait';
export interface ZoomState { isActive: boolean; translateX: number; translateY: number; isDragging: boolean; scale: number; }

export interface FlipbookStore {
    /** Drawing mode: one pointer draws, and page turns, swipes, double-tap zoom, text selection and note placement are off. */
    drawingMode: Signal<boolean>; drawingTool: Signal<FlipbookDrawingToolState | null>; drawingStrokes: Signal<ReadonlyMap<number, ReadonlyArray<FlipbookStroke>>>;
    /** Bumped when a second finger lands, so a stroke in progress is dropped and the gesture goes to pinch zoom. */
    drawingCancel: Signal<number>;
    /** Colours and tools of the `drawing` option, for the panel. Null when drawing is off. */
    drawingConfig: Signal<{ colors: string[]; tools: FlipbookDrawingToolName[] } | null>;
    /** Whether the drawing history can step back or forward; the panel buttons follow it. */
    drawingHistory: Signal<{ undo: boolean; redo: boolean }>;
    textAvailable: Signal<boolean>; textPages: Signal<ReadonlyMap<number, FlipbookTextPage>>; textSelection: Signal<boolean>;
    pageNoteDocuments: Signal<ReadonlyMap<number, FlipbookNoteDocument>>; noteEditor: Signal<FlipbookNoteEditorFactory | undefined>; canAnnotate: Signal<boolean>; noteColors: Signal<FlipbookNoteColor[]>; noteGroups: Signal<FlipbookNoteGroup[]>; noteGroupFilter: Signal<string>; searchHighlightStyle: Signal<FlipbookSearchHighlightStyle>; hoverAnnotationId: Signal<string | null>; placingNote: Signal<boolean>; pendingAnnotation: Signal<FlipbookAnnotation | null>; notesView: Signal<'page' | 'all'>; searchAvailable: Signal<boolean>; searchBusy: Signal<boolean>; searchProgress: Signal<FlipbookSearchProgress | null>; searchFailed: Signal<boolean>; notesSaving: Signal<boolean>; notesFailed: Signal<boolean>;
    currentPage: Signal<number>; totalPages: Signal<number>; isSingleMode: Signal<boolean>;
    showThumbs: Signal<boolean>; showToc: Signal<boolean>; showNotes: Signal<boolean>; showSearch: Signal<boolean>; showArrows: Signal<boolean>; orientation: Signal<Orientation>;
    flipState: Signal<FlipState>; themeMode: Signal<FlipbookThemeMode>; allowDownload: Signal<boolean>; showShare: Signal<boolean>; bookmarkedPages: Signal<ReadonlySet<number>>; pageNotes: Signal<ReadonlyMap<number, string>>;
    hasDownloadUrl: Signal<boolean>; isPdfMode: Signal<boolean>; primaryColor: Signal<string>; whiteLabel: Signal<boolean>;
    isZoomed: Signal<boolean>; isAutoPlaying: Signal<boolean>; autoPlayInterval: Signal<number>;
    soundEnabled: Signal<boolean>; searchQuery: Signal<string>; searchResults: Signal<FlipbookSearchResult[]>; hotspots: Signal<FlipbookHotspot[]>; activeHotspotId: Signal<string | null>; annotations: Signal<FlipbookAnnotation[]>; activeAnnotationId: Signal<string | null>; locale: Signal<string>; messages: Signal<Partial<Record<string, PartialFlipbookMessages>>>; zoomState: Signal<ZoomState>; imageTiers: Signal<ResolvedImageTiers | null>; tierZoom: Signal<number>; viewportWidth: Signal<number>; pages: Signal<NormalizedFlipbookPage[]>; toc: Signal<FlipbookTocEntry[]>;
    isDoublePageLayout: ReadonlySignal<boolean>; isFrontCover: ReadonlySignal<boolean>; isBackCover: ReadonlySignal<boolean>;
    init(options: FlipbookEngineOptions, total: number, mappedPages: NormalizedFlipbookPage[], hasPdfUrl: boolean, isPdfMode?: boolean): void;
    reset(): void;
}

import type { ResolvedImageTiers } from '../core/imageTiers';

const initialZoomState = (): ZoomState => ({ isActive: false, translateX: 0, translateY: 0, isDragging: false, scale: 1 });

/** Creates an isolated reactive state container for one FlipbookEngine instance. */
export function createFlipbookStore(): FlipbookStore {
    const textPages = signal<ReadonlyMap<number, FlipbookTextPage>>(new Map());
    const textSelection = signal(false), textAvailable = signal(false);
    const drawingMode = signal(false), drawingTool = signal<FlipbookDrawingToolState | null>(null), drawingStrokes = signal<ReadonlyMap<number, ReadonlyArray<FlipbookStroke>>>(new Map()), drawingCancel = signal(0), drawingConfig = signal<{ colors: string[]; tools: FlipbookDrawingToolName[] } | null>(null), drawingHistory = signal({ undo: false, redo: false });
    const pageNoteDocuments = signal<ReadonlyMap<number, FlipbookNoteDocument>>(new Map());
    const noteEditor = signal<FlipbookNoteEditorFactory | undefined>(undefined);
    const canAnnotate = signal(false), placingNote = signal(false), pendingAnnotation = signal<FlipbookAnnotation | null>(null);
    const noteColors = signal<FlipbookNoteColor[]>([]), noteGroups = signal<FlipbookNoteGroup[]>([]), noteGroupFilter = signal(''), hoverAnnotationId = signal<string | null>(null);
    const searchHighlightStyle = signal<FlipbookSearchHighlightStyle>('highlight');
    const notesView = signal<'page' | 'all'>('page');
    const searchAvailable = signal(false), searchBusy = signal(false), searchProgress = signal<FlipbookSearchProgress | null>(null), searchFailed = signal(false), notesSaving = signal(false), notesFailed = signal(false);
    const currentPage = signal(0), totalPages = signal(0), isSingleMode = signal(false);
    const showThumbs = signal(false), showToc = signal(false), showNotes = signal(false), showSearch = signal(false), showArrows = signal(true), orientation = signal<Orientation>('landscape');
    const flipState = signal<FlipState>('read'), themeMode = signal<FlipbookThemeMode>('auto');
    const allowDownload = signal(true), showShare = signal(true), hasDownloadUrl = signal(false), isPdfMode = signal(false), primaryColor = signal('#7367f0');
    const whiteLabel = signal(false), isZoomed = signal(false), isAutoPlaying = signal(false);
    const bookmarkedPages = signal<ReadonlySet<number>>(new Set());
    const pageNotes = signal<ReadonlyMap<number, string>>(new Map());
    const autoPlayInterval = signal(3000), soundEnabled = signal(true);
    const searchQuery = signal(''), searchResults = signal<FlipbookSearchResult[]>([]);
    const hotspots = signal<FlipbookHotspot[]>([]), activeHotspotId = signal<string | null>(null);
    const annotations = signal<FlipbookAnnotation[]>([]), activeAnnotationId = signal<string | null>(null);
    const locale = signal('en');
    const messages = signal<Partial<Record<string, PartialFlipbookMessages>>>({});
    const imageTiers = signal<ResolvedImageTiers | null>(null), tierZoom = signal(1), viewportWidth = signal(typeof window !== 'undefined' ? window.innerWidth : 1280);
    const zoomState = signal<ZoomState>(initialZoomState()), pages = signal<NormalizedFlipbookPage[]>([]), toc = signal<FlipbookTocEntry[]>([]);
    const isDoublePageLayout = computed(() => !isSingleMode.value && orientation.value === 'landscape');
    const isFrontCover = computed(() => isDoublePageLayout.value && currentPage.value === 0);
    const isBackCover = computed(() => isDoublePageLayout.value && currentPage.value >= totalPages.value - 1);
    const init = (options: FlipbookEngineOptions, total: number, mappedPages: NormalizedFlipbookPage[], hasPdfUrl: boolean, pdfMode = hasPdfUrl) => {
        pageNoteDocuments.value = new Map(Object.entries(options.noteDocuments ?? {}).map(([page, doc]) => [Number(page), doc])); noteEditor.value = options.noteEditor; canAnnotate.value = !!options.annotationProvider; placingNote.value = false; pendingAnnotation.value = null;
        noteColors.value = normalizeNoteColors(options.noteColors); noteGroups.value = normalizeNoteGroups(options.noteGroups); noteGroupFilter.value = ''; hoverAnnotationId.value = null;
        searchHighlightStyle.value = normalizeSearchHighlightStyle(options.searchHighlightStyle);
        textAvailable.value = !!options.textLayerProvider;
        textPages.value = new Map(); textSelection.value = options.textSelection ?? false;
        searchAvailable.value = pdfMode || !!options.searchProvider;
        totalPages.value = total; pages.value = mappedPages; hasDownloadUrl.value = hasPdfUrl; isPdfMode.value = pdfMode;
        if (options.theme !== undefined) themeMode.value = options.theme;
        if (options.primaryColor !== undefined) primaryColor.value = options.primaryColor;
        if (options.showThumbs !== undefined) showThumbs.value = options.showThumbs;
        if (options.showToc !== undefined) showToc.value = options.showToc;
        showNotes.value = false; notesView.value = 'page';
        showSearch.value = false; searchBusy.value = false; searchProgress.value = null; searchFailed.value = false; notesSaving.value = false; notesFailed.value = false;
        searchQuery.value = '';
        searchResults.value = [];
        hotspots.value = options.hotspots ?? [];
        activeHotspotId.value = null;
        annotations.value = options.annotations ?? [];
        activeAnnotationId.value = null;
        toc.value = normalizeFlipbookToc(options.toc ?? [], total);
        if (options.showArrows !== undefined) showArrows.value = options.showArrows;
        if (options.allowDownload !== undefined) allowDownload.value = options.allowDownload;
        if (options.showShare !== undefined) showShare.value = options.showShare;
        if (options.whiteLabel !== undefined) whiteLabel.value = options.whiteLabel;
        if (options.soundEnabled !== undefined) soundEnabled.value = options.soundEnabled;
        if (options.locale !== undefined) locale.value = options.locale;
        if (options.messages !== undefined) messages.value = options.messages;
        if (options.isSingleMode !== undefined) isSingleMode.value = options.isSingleMode;
        if (options.singleMode !== undefined) isSingleMode.value = options.singleMode;
        if (options.autoPlay !== undefined) isAutoPlaying.value = options.autoPlay;
        if (options.autoPlayInterval !== undefined) autoPlayInterval.value = options.autoPlayInterval;
        bookmarkedPages.value = new Set((options.bookmarks ?? []).map((page) => Math.trunc(page)).filter((page) => Number.isInteger(page) && page >= 0 && page < total));
        pageNotes.value = new Map(Object.entries(options.notes ?? {}).map(([page, note]) => [Math.trunc(Number(page)), String(note).trim()] as const).filter(([page, note]) => Number.isInteger(page) && page >= 0 && page < total && note.length > 0));
        currentPage.value = 0;
    };
    const reset = () => {
        textPages.value = new Map(); textSelection.value = false; textAvailable.value = false;
        drawingMode.value = false; drawingTool.value = null; drawingStrokes.value = new Map(); drawingHistory.value = { undo: false, redo: false }; drawingConfig.value = null;
        currentPage.value = 0;
        totalPages.value = 0;
        isSingleMode.value = false;
        showThumbs.value = false;
        showToc.value = false;
        showNotes.value = false; notesView.value = 'page';
        showSearch.value = false; searchBusy.value = false; searchProgress.value = null; searchFailed.value = false; notesSaving.value = false; notesFailed.value = false;
        showArrows.value = true;
        orientation.value = 'landscape';
        flipState.value = 'read';
        themeMode.value = 'auto';
        allowDownload.value = true;
        showShare.value = true;
        hasDownloadUrl.value = false;
        isPdfMode.value = false;
        searchAvailable.value = false; noteColors.value = []; noteGroups.value = []; noteGroupFilter.value = ''; hoverAnnotationId.value = null; pageNoteDocuments.value = new Map(); canAnnotate.value = false; placingNote.value = false; pendingAnnotation.value = null;
        primaryColor.value = '#7367f0';
        whiteLabel.value = false;
        isZoomed.value = false;
        isAutoPlaying.value = false;
        autoPlayInterval.value = 3000;
        soundEnabled.value = true;
        locale.value = 'en';
        messages.value = {};
        zoomState.value = initialZoomState(); tierZoom.value = 1;
        pages.value = [];
        toc.value = [];
        bookmarkedPages.value = new Set();
        pageNotes.value = new Map();
        searchQuery.value = '';
        searchResults.value = [];
        hotspots.value = [];
        activeHotspotId.value = null;
        annotations.value = [];
        activeAnnotationId.value = null;
    };
    return { drawingMode, drawingTool, drawingStrokes, drawingCancel, drawingConfig, drawingHistory, noteColors, noteGroups, noteGroupFilter, searchHighlightStyle, hoverAnnotationId, textAvailable, textPages, textSelection, pageNoteDocuments, noteEditor, canAnnotate, placingNote, pendingAnnotation, notesView, searchAvailable, searchBusy, searchProgress, searchFailed, notesSaving, notesFailed, currentPage, totalPages, isSingleMode, showThumbs, showToc, showNotes, showSearch, showArrows, orientation, flipState, themeMode, allowDownload, showShare, bookmarkedPages, pageNotes, hasDownloadUrl, isPdfMode, primaryColor, whiteLabel, isZoomed, isAutoPlaying, autoPlayInterval, soundEnabled, searchQuery, searchResults, hotspots, activeHotspotId, annotations, activeAnnotationId, locale, messages, zoomState, imageTiers, tierZoom, viewportWidth, pages, toc, isDoublePageLayout, isFrontCover, isBackCover, init, reset };
}

// Compatibility exports for consumers of the former internal singleton module.
const legacyStore = createFlipbookStore();
export const currentPage = legacyStore.currentPage, totalPages = legacyStore.totalPages, isSingleMode = legacyStore.isSingleMode;
export const showThumbs = legacyStore.showThumbs, showToc = legacyStore.showToc, showNotes = legacyStore.showNotes, showSearch = legacyStore.showSearch, showArrows = legacyStore.showArrows, orientation = legacyStore.orientation;
export const flipState = legacyStore.flipState, themeMode = legacyStore.themeMode, allowDownload = legacyStore.allowDownload, bookmarkedPages = legacyStore.bookmarkedPages, pageNotes = legacyStore.pageNotes;
export const hasDownloadUrl = legacyStore.hasDownloadUrl, isPdfMode = legacyStore.isPdfMode, primaryColor = legacyStore.primaryColor, whiteLabel = legacyStore.whiteLabel;
export const isZoomed = legacyStore.isZoomed, isAutoPlaying = legacyStore.isAutoPlaying, autoPlayInterval = legacyStore.autoPlayInterval;
export const soundEnabled = legacyStore.soundEnabled, searchQuery = legacyStore.searchQuery, searchResults = legacyStore.searchResults, hotspots = legacyStore.hotspots, activeHotspotId = legacyStore.activeHotspotId, annotations = legacyStore.annotations, activeAnnotationId = legacyStore.activeAnnotationId, locale = legacyStore.locale, messages = legacyStore.messages, zoomState = legacyStore.zoomState, pages = legacyStore.pages, toc = legacyStore.toc;
export const isDoublePageLayout = legacyStore.isDoublePageLayout, isFrontCover = legacyStore.isFrontCover, isBackCover = legacyStore.isBackCover;
export function initStore(options: FlipbookEngineOptions, total: number, mappedPages: NormalizedFlipbookPage[], hasPdfUrl: boolean) { legacyStore.init(options, total, mappedPages, hasPdfUrl); }


