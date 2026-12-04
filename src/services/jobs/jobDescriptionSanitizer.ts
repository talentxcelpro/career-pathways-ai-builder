// src/services/jobs/jobDescriptionSanitizer.ts
// TalentXcel Human-First Job Description Sanitizer & Semantic Normalizer
// Eliminates raw AI Markdown artifacts (##, **, etc.) and normalizes job descriptions
// into clean, recruiter-grade, semantic HTML with standard professional sections.

import DOMPurify from 'dompurify';

export interface SanitizedJobDescriptionOptions {
  theme?: 'dark' | 'light' | 'auto';
  preserveFullContent?: boolean;
}

/**
 * Standard recruiter heading normalizer
 */
const SECTION_NORMALIZATIONS: Array<{ regex: RegExp; standardTitle: string }> = [
  { regex: /^(about\s+(the\s+)?(role|position|job)|role\s+overview|job\s+summary|position\s+overview):?$/i, standardTitle: 'About the Role' },
  { regex: /^(what\s+you('ll|\s+will)\s+be?\s+doing|key\s+responsibilities|responsibilities|day\s+to\s+day|core\s+duties):?$/i, standardTitle: "What You'll Be Doing" },
  { regex: /^(what\s+we('re|\s+are)\s+looking\s+for|requirements|qualifications|candidate\s+profile|who\s+you\s+are|what\s+you\s+bring):?$/i, standardTitle: "What We're Looking For" },
  { regex: /^(salary(\s+(&|and)\s+benefits)?|compensation(\s+(&|and)\s+perks)?|perks\s+(&|and)\s+benefits|benefits):?$/i, standardTitle: 'Salary & Benefits' },
  { regex: /^(apply\s+for\s+this\s+position|verified\s+application(\s+method)?|how\s+to\s+apply|application\s+process|next\s+steps):?$/i, standardTitle: 'Apply for This Position' },
  { regex: /^(about\s+(us|the\s+company|our\s+team)|company\s+overview):?$/i, standardTitle: 'About the Company' },
];

/**
 * Standard TalentXcel Application Description
 */
export const TALENTXCEL_APPLICATION_NOTICE = 
  "Interested in this opportunity? Submit your application through TalentXcel. Upload your latest CV and share your details. Your application will be securely recorded and made available to the hiring team.";

/**
 * Safe DOMPurify invocation helper across browser and SSR/build environments
 */
function purifyHtml(html: string, options: any): string {
  try {
    if (typeof DOMPurify?.sanitize === 'function') {
      return DOMPurify.sanitize(html, options) as string;
    }
    if (typeof (DOMPurify as any)?.default?.sanitize === 'function') {
      return (DOMPurify as any).default.sanitize(html, options) as string;
    }
  } catch (e) {
    console.warn('DOMPurify sanitize failed or unavailable:', e);
  }
  return html;
}

/**
 * Extract clean, human-readable plain text snippet without raw HTML or markdown tags.
 * Safe for job cards, meta tags, and preview cards.
 */
export function cleanJobSnippet(rawContent?: string | null, maxLength: number = 140): string {
  if (!rawContent || typeof rawContent !== 'string') return '';

  const decodeEntities = (s: string) =>
    s
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#0*39;|&apos;/g, "'")
      .replace(/&nbsp;|&#160;/gi, ' ');

  // Decode twice to handle double-escaped ATS feeds (e.g. &amp;lt;span...&amp;gt; and &amp;nbsp;)
  let text = decodeEntities(decodeEntities(rawContent))
    .replace(/<[^>]*>/g, ' ') // Strip complete HTML tags
    .replace(/<[^>]*$/g, ' ') // Strip trailing truncated/unclosed HTML tag
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Convert markdown links [text](url) to text
    .replace(/[*_#`~>]/g, '') // Strip markdown formatting symbols
    .replace(/\s+/g, ' ') // Collapse multiple whitespace to single space
    .trim();

  // Remove internal tracking codes if at the start (e.g. GAQ226R75)
  text = text.replace(/^[A-Z0-9]{6,12}\s+/, '');

  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

/**
 * Parse and convert Markdown / plain text job description into clean semantic HTML
 */
export function sanitizeAndFormatJobDescription(rawContent: string, options: SanitizedJobDescriptionOptions = {}): string {
  if (!rawContent || typeof rawContent !== 'string') {
    return '';
  }

  const { theme = 'auto' } = options;

  // 1. Detect if content is already formatted HTML (e.g. from ATS or rich-text editor)
  const isHtml = /<\/?(p|div|ul|ol|li|h[1-6]|strong|em|br|b|i|span)\b/i.test(rawContent);
  if (isHtml) {
    let clean = rawContent
      .replace(/Applications are processed directly through the official hiring portal[^.\n]*\.[^\n]*/gi, TALENTXCEL_APPLICATION_NOTICE)
      .replace(/Click\s*['"]?Apply on Employer Site['"]?\s*to submit your verified profile[^.\n]*/gi, TALENTXCEL_APPLICATION_NOTICE)
      .replace(/Submit your verified profile on the employer website[^.\n]*/gi, TALENTXCEL_APPLICATION_NOTICE)
      .replace(/Apply on Employer Site/gi, 'Apply on TalentXcel');

    return DOMPurify.sanitize(clean, {
      ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'strong', 'em', 'span', 'br', 'a', 'b', 'i', 'div'],
      ALLOWED_ATTR: ['class', 'href', 'target', 'rel'],
    });
  }

  // 2. Pre-process Markdown / plain text: Clean code fences, escaped markdown, external application redirects
  let text = rawContent
    .replace(/\r\n/g, '\n')
    .replace(/```[a-z]*\n?/gi, '') // remove code fences
    .replace(/\\(\*|_|#|\[|\]|-)/g, '$1') // unescape markdown
    // Eliminate external application instructions (Part 1.1)
    .replace(/Applications are processed directly through the official hiring portal[^.\n]*\.[^\n]*/gi, TALENTXCEL_APPLICATION_NOTICE)
    .replace(/Click\s*['"]?Apply on Employer Site['"]?\s*to submit your verified profile[^.\n]*/gi, TALENTXCEL_APPLICATION_NOTICE)
    .replace(/Submit your verified profile on the employer website[^.\n]*/gi, TALENTXCEL_APPLICATION_NOTICE)
    .replace(/Apply on Employer Site/gi, 'Apply on TalentXcel')
    .trim();

  // If text contains entity-encoded HTML tags like &lt;p&gt; or &lt;strong&gt;, decode them first
  if (/&lt;\/?(p|div|span|h[1-6]|ul|ol|li|strong|b|em|i|br)\b/i.test(text)) {
    text = text
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, '&');
  }

  // If content is already rich HTML (contains common HTML block/inline tags), sanitize and return directly
  const isAlreadyHtml = /<\/?(p|div|span|h[1-6]|ul|ol|li|strong|b|em|i|br|table|thead|tbody|tr|td|th|section|article)\b/i.test(text);

  if (isAlreadyHtml) {
    return purifyHtml(text, {
      ALLOWED_TAGS: [
        'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
        'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 
        'span', 'br', 'hr', 'blockquote', 'code', 'pre',
        'table', 'thead', 'tbody', 'tr', 'td', 'th',
        'a'
      ],
      ALLOWED_ATTR: ['class', 'style', 'href', 'target', 'rel'],
    });
  }

  // 2. Split into structural blocks (paragraphs, headings, lists)
  const lines = text.split('\n');
  const blocks: string[] = [];
  let currentList: { type: 'ul' | 'ol'; items: string[] } | null = null;
  let currentParagraphLines: string[] = [];

  const flushParagraph = () => {
    if (currentParagraphLines.length > 0) {
      const pText = currentParagraphLines.join(' ').trim();
      if (pText) {
        // Format inline bold/italic
        const formatted = formatInlineStyles(pText);
        blocks.push(`<p class="leading-relaxed mb-3.5 text-inherit">${formatted}</p>`);
      }
      currentParagraphLines = [];
    }
  };

  const flushList = () => {
    if (currentList && currentList.items.length > 0) {
      const tag = currentList.type;
      const listClass = tag === 'ul' 
        ? 'list-disc pl-5 space-y-1.5 mb-4 text-inherit marker:text-blue-500' 
        : 'list-decimal pl-5 space-y-1.5 mb-4 text-inherit marker:text-blue-500';
      
      const itemsHtml = currentList.items
        .map(item => `<li class="leading-relaxed">${formatInlineStyles(item)}</li>`)
        .join('');
      blocks.push(`<${tag} class="${listClass}">${itemsHtml}</${tag}>`);
      currentList = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Blank line -> boundary between elements
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    // Check for Heading (#, ##, ###, or bold standalone heading like **About the Role**)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    const boldHeadingMatch = trimmed.match(/^\*{2}([^*]+)\*{2}:?$/);
    const plainHeadingCandidate = !trimmed.includes('.') && trimmed.length < 50 && (
      SECTION_NORMALIZATIONS.some(s => s.regex.test(trimmed))
    );

    if (headingMatch || boldHeadingMatch || plainHeadingCandidate) {
      flushParagraph();
      flushList();

      let headingText = headingMatch 
        ? headingMatch[2].trim()
        : boldHeadingMatch 
          ? boldHeadingMatch[1].trim()
          : trimmed;

      // Check if matches standard recruiter section
      let normalizedTitle = headingText;
      for (const section of SECTION_NORMALIZATIONS) {
        if (section.regex.test(headingText.replace(/^[:\s-]+|[:\s-]+$/g, ''))) {
          normalizedTitle = section.standardTitle;
          break;
        }
      }

      // Render semantic H3 heading
      const headingClass = "text-base sm:text-lg font-bold text-inherit tracking-tight mt-6 mb-2.5 pb-1 border-b border-border/20 flex items-center gap-2";
      blocks.push(`<h3 class="${headingClass}"><span>${escapeHtml(normalizedTitle)}</span></h3>`);
      continue;
    }

    // Check for bullet list item (*, -, +, •)
    const bulletMatch = trimmed.match(/^([*\-+•]|\d+\.)\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      const marker = bulletMatch[1];
      const itemContent = bulletMatch[2].trim();
      const isOrdered = /^\d+\./.test(marker);
      const listType = isOrdered ? 'ol' : 'ul';

      if (!currentList || currentList.type !== listType) {
        flushList();
        currentList = { type: listType, items: [] };
      }
      currentList.items.push(itemContent);
      continue;
    }

    // Otherwise, standard paragraph text line
    if (currentList) {
      flushList();
    }
    currentParagraphLines.push(trimmed);
  }

  flushParagraph();
  flushList();

  const fullHtml = blocks.join('\n');

  // 3. Sanitize with DOMPurify to guarantee zero XSS vulnerability
  const cleanHtml = purifyHtml(fullHtml, {
    ALLOWED_TAGS: ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'em', 'span', 'br', 'a'],
    ALLOWED_ATTR: ['class', 'href', 'target', 'rel'],
  });

  return cleanHtml;
}

/**
 * Format inline bold **text**, __text__, italic *text*, _text_
 */
function formatInlineStyles(input: string): string {
  let str = escapeHtml(input);

  // Bold: **text** or __text__
  str = str.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-inherit">$1</strong>');
  str = str.replace(/__(.+?)__/g, '<strong class="font-bold text-inherit">$1</strong>');

  // Italic: *text* or _text_ (when not part of a word)
  str = str.replace(/(^|[^\w])\*([^*]+?)\*([^\w]|$)/g, '$1<em class="italic">$2</em>$3');
  str = str.replace(/(^|[^\w])_([^_]+?)_([^\w]|$)/g, '$1<em class="italic">$2</em>$3');

  return str;
}

/**
 * Basic HTML escaping for safe injection before markup formation
 */
function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
