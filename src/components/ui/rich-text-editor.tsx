'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import type QuillType from 'quill';

import { cn } from '@/lib/utils';

export type RichTextEditorProps = {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  /** Min height of the editor area (default: 300px) */
  minHeight?: number | string;
};

export type RichTextEditorHandle = {
  focus: () => void;
  blur: () => void;
  getHTML: () => string;
  getText: () => string;
  getQuill: () => QuillType | null;
};

const TOOLBAR_OPTIONS = [
  [{ font: [] }],
  [{ size: ['small', false, 'large', 'huge'] }],
  [{ header: [1, 2, 3, 4, 5, 6, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  ['blockquote'],
  ['link', 'image', 'video'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ indent: '-1' }, { indent: '+1' }],
  [{ color: [] }, { background: [] }],
  [{ align: [] }],
];

const DEFAULT_PLACEHOLDER = 'Nhập nội dung...';

const RichTextEditor = forwardRef<RichTextEditorHandle, RichTextEditorProps>(
  function RichTextEditor(
    {
      value,
      onChange,
      placeholder = DEFAULT_PLACEHOLDER,
      className,
      readOnly = false,
      disabled = false,
      id,
      ariaLabel,
      minHeight = 300,
    },
    ref,
  ) {
    const editorRef = useRef<HTMLDivElement | null>(null);
    const quillRef = useRef<QuillType | null>(null);
    const onChangeRef = useRef(onChange);

    // Keep latest onChange without re-initializing Quill.
    useEffect(() => {
      onChangeRef.current = onChange;
    }, [onChange]);

    // Initialize Quill exactly once.
    useEffect(() => {
      const host = editorRef.current;
      if (!host || quillRef.current) return;

      let cancelled = false;

      (async () => {
        const [{ default: Quill }, DOMPurifyModule] = await Promise.all([
          import('quill'),
          import('dompurify'),
          import('quill/dist/quill.snow.css'),
        ]);
        if (cancelled || !host) return;

        const quill = new Quill(host, {
          theme: 'snow',
          placeholder,
          readOnly: readOnly || disabled,
          modules: { toolbar: TOOLBAR_OPTIONS },
        });

        // Set initial value (sanitized) without firing onChange.
        if (value) {
          const DOMPurify = DOMPurifyModule.default ?? DOMPurifyModule;
          const safe = DOMPurify.sanitize(value);
          quill.clipboard.dangerouslyPasteHTML(safe, 'silent');
        }

        quill.on('text-change', (_delta, _old, source) => {
          if (source !== 'user') return;
          onChangeRef.current?.(quill.root.innerHTML);
        });

        quillRef.current = quill;
      })().catch(() => {
        // Ignore client-only import errors (e.g., SSR / HMR teardown).
      });

      return () => {
        cancelled = true;
        const quill = quillRef.current;
        quill?.off?.('text-change');
        quillRef.current = null;
        host.innerHTML = '';
      };
      // Init once — subsequent prop updates handled by dedicated effects below.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Sync external `value` (controlled), avoiding loops with internal edits.
    useEffect(() => {
      const quill = quillRef.current;
      if (!quill || value === undefined) return;
      if (value === quill.root.innerHTML) return;

      let active = true;
      import('dompurify').then((mod) => {
        if (!active) return;
        const DOMPurify = mod.default ?? mod;
        const safe = DOMPurify.sanitize(value);
        if (safe === quill.root.innerHTML) return;
        const sel = quill.getSelection();
        quill.clipboard.dangerouslyPasteHTML(safe, 'silent');
        if (sel) {
          const length = quill.getLength();
          quill.setSelection(
            { index: Math.min(sel.index, length - 1), length: 0 },
            'silent',
          );
        }
      });

      return () => {
        active = false;
      };
    }, [value]);

    // Sync readOnly / disabled.
    useEffect(() => {
      quillRef.current?.enable(!(readOnly || disabled));
    }, [readOnly, disabled]);

    useImperativeHandle(
      ref,
      () => ({
        focus: () => quillRef.current?.focus(),
        blur: () => quillRef.current?.blur(),
        getHTML: () => quillRef.current?.root.innerHTML ?? '',
        getText: () => quillRef.current?.getText() ?? '',
        getQuill: () => quillRef.current,
      }),
      [],
    );

    const styleVar = {
      ['--rte-min-height' as string]:
        typeof minHeight === 'number' ? `${minHeight}px` : minHeight,
    } as React.CSSProperties;

    return (
      <div
        className={cn('rte-wrapper w-full', className)}
        data-disabled={disabled || undefined}
        style={styleVar}
      >
        <div
          ref={editorRef}
          id={id}
          aria-label={ariaLabel}
        />
      </div>
    );
  },
);

export default RichTextEditor;
export { RichTextEditor };
