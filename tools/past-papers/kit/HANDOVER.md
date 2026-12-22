# Past papers: handover for a new chat (updated 22 Dec 2026: GCSE Food Preparation and Nutrition, GCSE Psychology, GCSE Sociology (AQA) and A-level Geography AQA added, then A-level History AQA and Edexcel and A-level Geography Edexceland OCR A-level History H505 and Geography H481: batch complete, see 'Batch 22 Dec'; 18 Dec: GCSE Design and Technology AQA 8552; GCSE History AQA 8145 and Edexcel 1HI0 built by OPTION; earlier 17 Dec: GCSE Business, GCSE Religious Studies A, GCSE English Literature by set text)

Site root on Billy's Mac: /Users/james/Desktop/Websites/AI Study Method
Build (from the site root): python3 tools/past-papers/build-past-papers.py classcraft/_data/past-papers/*.json

## Rules (Billy)
- Never commit or push. Billy pushes. Give him a push command that leaves out the velvet-worlds and arcade changes.
- Existing URLs never change. Past-papers pages stay noindex until Billy says otherwise, except the hub and the 10 AQA/Edexcel science courses in INDEXED in build-past-papers.py, which Billy opened to search on 22 Dec 2026.
- Never fabricate. Report every gap.
- Link to the board's PDFs at #page=N; never host them. Never link a CCEA file whose link is broken.
- Verification: take md5s of every past-papers/**/index.html before and after a build. Only the new pages and the hub files (index.html, menu.json, lesson-links.json) may change.
- Second (Fable) checks: done for all nine CCEA courses on 15 Dec 2026. GCSE Computer Science (AQA, OCR, Edexcel) still single-pass.
- TAGGING POLICY from 15 Dec 2026 (Billy's decision): no more full Fable second passes (very expensive; on CCEA they changed only 25 of 18,696
  displayed tags, 0.13%). New courses get ONE Opus pass, then a re-check of only the parts Opus marked confidence "low" (usually 1-3%):
  re-tag those blind (Opus is fine), and settle any that still differ by reading the question against the spec.
  Keep pending_check true and the "Second independent check pending" wording on single-pass courses: the page may say "checked" ONLY for courses
  that had a full independent second pass. Never describe model agreement as accuracy (shared errors are invisible to it).
  Real accuracy is to be measured by Billy hand-checking about 100 random parts of one course (e.g. CCEA GCSE Physics) against the spec;
  the AQA Physics human check sheet serves the same purpose and is still unfilled. Offer a sample sheet when he wants to do it.

## State
- 74 courses built (22 Dec: A-level History AQA, Edexcel and OCR (option layout), A-level Geography Edexcel and OCR, GCSE Food Preparation and Nutrition AQA, GCSE Psychology AQA, GCSE Sociology AQA, A-level Geography AQA; GCSE Design and Technology AQA added 18 Dec; GCSE History AQA and Edexcel added 18 Dec, option layout: see its section; GCSE English Literature AQA and Edexcel added 17 Dec, set-text layout; GCSE Geography, A-level Further Maths, A-level Economics, A-level Business and A-level Sociology added 16 Dec; GCSE Business AQA, Edexcel and OCR and GCSE Religious Studies AQA A 17 Dec: see their sections). AQA, Edexcel, OCR (GCSE and A-level sciences and maths, A-level Psychology, GCSE Computer Science) and CCEA (below).
- GCSE Computer Science (AQA, OCR, Edexcel): single Opus tagging pass, pending_check true, second check still to do. Gaps:
  AQA June 2024/2025 Paper 1 and sample sets by year only; OCR 6 parts dropped; Edexcel Paper 2 by year only.
- The AQA Physics human check sheet is still unfilled.
- The project docs space is full, so handover notes now live here.

## GCSE Geography (built 16 Dec 2026; single Opus pass + low-confidence re-check, pending_check true)
| course (data file) | page | spec | papers in topic index | parts | gaps |
|---|---|---|---|---|---|
| geography-gcse-aqa | /past-papers/gcse/geography/aqa/ | 8035 | 18 (June 2022-2025, Nov 2020, Nov 2021) | 611 | 2024 sample set (AQA's 2016 specimen) By year only: Q2 labels lost in its text layer |
| geography-b-gcse-edexcel | /past-papers/gcse/geography-b/edexcel/ | 1GB0 | 24 (June 2018, 2019, Nov 2020, Nov 2021, June 2022-2025) | 721 | June 2026 needs a Pearson sign-in (not linked); no June 2020 |
| geography-gcse-ocr (subject "Geography B") | /past-papers/gcse/geography-b/ocr/ | J384 | 15 (June 2022-2025, Nov 2021) | 317 | Nov 2021 P2 Q5 dropped (QP labels a part 5(a)(iii), MS labels it 5(b)); June 2026 not posted |
- Entries: AQA ~67% of UK GCSE Geography (tutor2u 2025: 202,253 of 302,706); Pearson 47,912 (A and B together, split not found).
- Edexcel B chosen as agreed; the site's Edexcel geography lessons are Spec A (1GA0), so the B page links no mini-lessons.
- OCR: ocr.org.uk is behind Cloudflare. curl from the Mac gets 403; Billy ticks the check in his Chrome, then Claude in Chrome downloads
  (fetch -> blob -> a[download]) into ~/Downloads (folder access needed). Chrome may first need "allow multiple downloads" for ocr.org.uk;
  downloads can arrive minutes late, so check for "(1)" duplicates (md5-identical here). J384 spec used: Version 2.0 (June 2026).
- Parsers: tools/past-papers/geo_aqa.py (sequential "0 1 . 1 0" headers; marks settled against the MS margin mark; SPaG separate;
  options from section instructions; June 2022 P2 "either Section B or Section C"), geo_edexcel.py (edexcel_pipeline splitter + SPaG,
  EITHER/OR groups, forward MS search with label fallbacks), geo_ocr.py (psy_ocr splitter/matcher + "(d*)" and "4* 1." normalisation,
  "5 (ii)" MS rows, June 2022 P1 options). Speclists/units: geo_spec.py -> tools/past-papers/geography/. Templates kit/template-geo{A,E,O}.txt.
  Work folders: _tmp/geo-aqa, _tmp/geo-edb, _tmp/geo-ocrb (pdf, txt, out.json, m-*.json); packets _tmp/geo-pack; agent outputs _tmp/_pack/geo-opus-out.tgz.
- Tagging: 1,649 parts, one Opus pass; 89 low (13 AQA, 59 Pearson, 17 OCR). Blind Opus re-check of those 89: 60 same, 29 one pass lists
  the other's code as acceptable, 0 genuine disagreements. 8 AQA parts that offer hot desert OR cold environment are listed under both.
  Pearson Paper 3 low-confidence parts mostly depend on Resource Booklet figures that are not in the text.
- The builder does not print the "tagging" field, so "(one tagging pass; a second independent check is still pending)" is in tag_basis.
- Builds reshuffle tied series rows on CCEA GCSE Maths and Combined Science (March/Summer same year) and AQA GCSE Computer Science (either can flip on any build); restore them from HEAD
  (git show HEAD:<file> > <file>) before giving the push command. ALSO restore past-papers/a-level/psychology/aqa/index.html from HEAD after
  every build until its units file carries the hand-edited Research Methods links (see the V18 note at the end): a rebuild puts all four back to Part 1.
- md5 snapshots: the Mac's VM has no `md5`; use md5sum. Simplest baseline is HEAD itself: start from a clean `git status past-papers` and compare with git afterwards.

## GCSE English Literature (built 17 Dec 2026 by SET TEXT; set text structural, focus labels single Opus pass, pending_check true)
| course (data file) | page | spec | series | papers | rows |
|---|---|---|---|---|---|
| english-literature-gcse-aqa | /past-papers/gcse/english-literature/aqa/ | 8702 Version 1.3 (28 Sept 2022) | Nov 2020, Nov 2021, June 2022-2025, Sample set 1 | 18 of 18 | 288 |
| english-literature-gcse-edexcel | /past-papers/gcse/english-literature/edexcel/ | 1ET0 Issue 2 | June 2017-2019, Nov 2020, Nov 2021, June 2022-2025 | 20 of 20 | 456 |
- Entries (AQMR 2024-25, Table_8, GCSE English literature, 594,105): AQA 485,580 (81.7%), WJEC 57,660 (9.7%, Eduqas + WJEC, not separable), Pearson 45,075 (7.6%), OCR 5,790 (1.0%). OCR J352 and Eduqas not built (Billy told 17 Dec).
- Indexed by SET TEXT: units = sections (Shakespeare, 19th-century novel, modern/post-1914, poetry anthology, unseen), subs = set texts with our lower-case keys (lit_texts.py). The set text comes from each QP's own contents table (structural, no model).
  Every paper passes: same marks for every question in a section; one question per section (both unseen parts) = cover total. Nothing dropped.
  AQA: Nov 2021 and June 2022 adapted papers 1M / 1N / 1P (30 each) + Paper 2 "Shakespeare and unseen poetry" (70; 07.1 = 24 + AO4 4, 07.2 = 8). AQA's "June 2024" Paper 2 is 8702/2R: footers print IB/G/Jun23/8702/2R, but the cover and AQA's June 2024 MS (8702/2R, same Q01) match; AQA's label kept. Nov 2020/2021 footers say Jun20/Jun21 (moved sittings).
  Pearson: one PDF = answer booklet + Questions and Extracts Booklet; PDF page = printed page + offset (offset read from the number beside the paper reference "P48674A" on each page; every Total line checked within 0-2 pages of its contents page). Section A (a)/(b) parts each 20 marks (checked against the question total). Nov 2021 and June 2022 adapted 2N / 2P (40 each).
  Pearson's first listed Nov 2021 copies (1ET0_*) return an HTML page: the second copies (1et0-*) are linked. June 2026 (QP/MS/ER) is under /content/dam/secure/ (teacher sign-in): not linked. No 2020 summer or 2021 summer papers (no exams).
  MS hand fix: Nov 2020 Paper 2 4(a) MS page 20 (the "4" is not in Pearson's text layer; HANDFIX in lit_edexcel.py).
- Focus labels (our own words, 3-8 words, e.g. "Lady Macbeth as a strong woman", "‘Ozymandias’: ideas about power", "Unseen comparison: fireworks"): one Opus pass, 12 agents, 744/744 rows, 0 low confidence, so no re-check was needed; 12 random rows hand-checked against the question. pending_check true.
  About 75 labels share a 5-word phrase with the question (a character name + "as a ... character"); short descriptive phrases, no sentences copied.
- Builder change (opt-in, APPLIED 17 Dec with Billy's OK; the patch script refuses to run twice): tools/past-papers/english-literature/patch_builder_settext.py. A data file with "index": "set text" gets set-text wording (title, og:title, tab, side heading "SET TEXTS", description), its own "tag_note", one row per part (no merging), and a Focus column. Tested on a scratch copy (~/sim in the Mac VM): rebuilding all 60 courses with the patched builder changes no existing page except the known ones (AQA Psychology hand edits, tied series CCEA Maths / CCEA Combined Science / AQA Computer Science) and the hub (two new courses; lesson links 750 -> 787).
- Pre-existing bug spotted (not fixed): the hub page past-papers/index.html has a literal og:title "{title} by topic".
- Built 17 Dec: data files classcraft/_data/past-papers/english-literature-gcse-{aqa,edexcel}.json (made by lit_finalize.py _tmp/lit-final). After the build, AQA Psychology, CCEA Combined Science and CCEA Maths were restored from HEAD; hub, menu.json and lesson-links.json changes checked as additions only (two courses; 37 lesson links added). 62 courses now.
- Tools: english-literature/{lit_texts.py, lit_aqa.py, lit_edexcel.py, lit_pack.py, lit_finalize.py, patch_builder_settext.py}; template kit/template-litfocus.txt. Work: _tmp/lit-aqa, _tmp/lit-ed (pdf, txt, out.json, fails.txt), _tmp/lit-pack (packets, focus-all.json), _tmp/lit-final (data files), _tmp/lit-preview (rendered pages).
- Mini-lessons linked per set text (31 cards) + unseen (both boards) and Pearson poetry collection; paper-level lessons not used as section banners (they would be labelled "Shakespeare mini-lesson").

## GCSE History (built 18 Dec 2026 by OPTION; option structural, key topics single Opus pass + low-confidence re-check, pending_check true)
| course (data file) | page | spec | series | papers | parts (rows) |
|---|---|---|---|---|---|
| history-gcse-aqa | /past-papers/gcse/history/aqa/ | 8145 Version 1.3 (24 Sept 2019; still current on AQA's spec page) | Nov 2020, Nov 2021, June 2022-2025, Sample set 1, Sample set 2 | 127 of 127 | 572 (607 rows) |
| history-gcse-edexcel | /past-papers/gcse/history/edexcel/ | 1HI0 Issue 6 (June 2024) | June 2018, June 2019, Nov 2020, Nov 2021, June 2022-2025 | 129 of 129 (125 with rows: June 2018 booklets 23/25/27/29 only repeat questions) | 712 (790 rows) |
- Entries (AQMR 2024-25, Table_8, 278,390): Pearson 159,420 (57.3%), AQA 90,690 (32.6%), OCR 19,320 (6.9%, J410 + J411), WJEC 8,965 (3.2%). OCR not built.
- Options: AQA has 16 (not 17): 1A A-D period studies, 1B A-E wider world depth, 2A A-C thematic, 2B A-D British depth (one QP per option; codes shown as AQA prints them, "1A/A"). Pearson 17: 10-13 (Paper 1), P1-P5 and B1-B4 (Paper 2 booklets), 30-33 (Paper 3).
- Layout (builder change APPLIED 18 Dec with Billy's OK; history/patch_builder_option.py refuses to run twice): data file "index": "option" -> one row per part (EITHER/OR alternatives such as 1(c)(i)/(ii), Paper 1 Q5/Q6 and booklet P Q3 "two of three" must never be merged), wording "By option", side heading "OPTIONS", "sorted by option and key topic", "New to this option?", whole-option card "(across the option)". Units = options with "part" = paper/section heading in the side list; subs = AQA Parts one-four / Pearson Key topics (+ "Historic environment" for 10-13), our lower-case keys opt1aa-1, opt10-he, optp4-2 (names only). Tested on a scratch copy (~/simh): all 62 existing courses unchanged except the known restores.
- Covers: every QP's component and series checked (cover + footer code; Pearson paper reference). Odd AQA files: AQA-81451B-QP-JUN25 = 1B/B (inter-war, 16 May 2025, 44); AQA-81452A-QP-JUN25 = 2B/A (Norman England, 5 June 2025, 40); both used as the June 2025 1B/B and 2B/A QPs. AQA Nov 2020 papers print Jun20, Nov 2021 print Jun21 (moved sittings; AQA's labels kept). Pearson June 2018 option 24 MS cover says "1HI0/25" but its content is B1/B2 (right file); June 2023 Paper 3 MSs print "1HIA"; Nov 2021 QPs print 1HI0 on the cover (files coded 1HIA).
- Checks (every paper passes; nothing dropped): AQA: cover "Answer all four/six questions" = questions found, sum + "[SPaG n marks]" = cover (1A 4,4,8,4,8,12 = 40; 1B 4,12,8,16+4; 2A 8,8,8,16(+4; no SPaG June 2022 and Nov 2021); 2B 8,8,8,16). AQA's Sample set 2 1A/C and 2B/D covers print 44 but neither has SPaG, questions = 40 = spec: checked against 40 (COVER_ERR in hist_aqa.py).
  Pearson: alternatives from its own EITHER/OR lines; every "(Total for Question N = X marks)" and the cover total checked. Paper 1 = 1+2(a)+2(b)+3+4+EITHER 5/6 (52; June 2022 and Nov 2021 48, no SPaG); P = 1+2+two of three Q3 bullets (32); B = 1(a)+1(b)+EITHER 1(c)(i)/(ii) (32); Paper 3 all (52). June 2025 new format: Paper 1 and P 1(a)/(b) 2+2 (P 4+4); Paper 3 EITHER 2(a) OR 2(b); B 1(a),(b) 2+2, 2 (12), EITHER 3 OR 4. June 2018 Paper 2 booklets 20-29 = one period study (Q1-3) + two British depth options (Option B1/B2 or B3/B4 headings): Section A + one depth option = 64.
  Pearson booklet P Q3 bullets are unlabelled on the paper: ids "3 (bullet 1)" ... "(bullet 3)"; MS page = the page printing that bullet's indicative content.
  June 2018 booklets print identical questions (checked): only P from 20/22/24/26/28 and B1-B2 from 20, B3-B4 from 21 are on the topic cards; all 10 booklets stay in By year (labels "20 (P1 with B1/B2)" ...).
- Tagging: structural (not tagged) 120: AQA 2B Q04 (always "How far does a study of [site]..." -> Part four historic environment), Pearson Paper 1 Section A (Q1-Q2 -> historic environment). One Opus pass on 1,164 parts (14 agents, kit/template-histK.txt; 1-2 keys, or the option code for questions spanning the option), 21 low (1.8%). Blind Opus re-check: 17 same, 4 differed and were settled by reading AQA's insert source captions and the MS (all AQA Q01 source questions): June 2023 1B/C -> Part one (MS: Marshall Plan); June 2022 1B/E -> Part three (Bush memoir, Iraq); June 2023 1B/E -> Part three (UN resolutions, WMD, 2002); Nov 2020 1B/E -> Part one (Gulf War 1991). 113 parts are on two key topics; 26 AQA thematic essays sit on the whole option. AQA source/interpretation questions were tagged from the question wording (sources not in the text). pending_check true.
- Gaps: AQA 1B/E Nov 2021 not on AQA's page (no QP/MS/insert); 2B/D June 2025 has no insert; 1A/D Sample set 1 has no MS (6 questions without a mark-scheme link); no AQA June 2026 yet. Pearson: Nov 2021 options 13, 32, P1, P2, P5 not on Pearson's page; option 13 has no June 2018, June 2019 or Nov 2020 papers; June 2026 needs a teacher sign-in (not linked); Nov 2021 MSs: first-listed caps copies not usable, lowercase copies linked (1HIA_12 and 1HIA_P4 caps copies used: the only ones).
- Mini-lessons linked per option: AQA 9, Pearson 10 (lesson links 787 -> 806).
- Tools: history/{hist_aqa_cat.py, hist_aqa.py, hist_ed_cat.py, hist_ed.py, hist_spec.py (units + speclists), hist_pack.py, hist_finalize.py, patch_builder_option.py}, units-history-gcse-{aqa,edexcel}.json, speclists-{aqa,edexcel}/. Work: _tmp/hist-aqa, _tmp/hist-ed (pdf, txt/raw, out.json, fails.txt, covers.txt), _tmp/hist-specs, _tmp/hist-pack (packets, allparts.json), _tmp/hist-tag/out (hK_*, hR_*, settled.json; also _tmp/_pack/hist-opus-out.tgz), _tmp/hist-final (data files), _tmp/hist-preview.
- A-level History (item 11) can reuse "index": "option".

## Batch 22 Dec 2026 (build-order items 9-12): four courses and later three more built; batch complete
Built (single Opus pass + blind re-check of low-confidence parts, pending_check true):
| course (data file) | page | spec | series | papers | parts (rows) | low (re-check same / settled by reading) |
|---|---|---|---|---|---|---|
| food-preparation-nutrition-gcse-aqa | /past-papers/gcse/food-preparation-and-nutrition/aqa/ | 8585 Version 1.1 (21 Jan 2019; AQA's page lists the PDF without a version) | Nov 2020, Nov 2021, June 2022-2025, Sample set 1 | 7 of 7 | 248 (245) | 5 (3 / 2) |
| psychology-gcse-aqa | /past-papers/gcse/psychology/aqa/ | 8182 Version 1.1 (14 Oct 2021) | same + Sample set 1 | 14 of 14 | 439 (437) | 6 (4 / 2) |
| sociology-gcse-aqa | /past-papers/gcse/sociology/aqa/ | 8192 Version 1.1 (14 Oct 2021) | same | 14 of 14 | 308 (384) | 16 (7 / 9) |
| geography-a-level-aqa | /past-papers/a-level/geography/aqa/ | 7037 Version 1.2 (2 Sept 2019) | same | 14 of 14 | 343 (342) | 56 (2 / 0; 54 figure-only parts listed under their topic as a whole) |
- Parsers: dt_aqa.py now also serves Food, GCSE Psychology and GCSE Sociology (changes, each checked to leave D&T and Food output unchanged: "total number of marks available" cover wording; Sections A-D; plain labels only on papers with no spaced labels; "(4 marks)" brackets; text may start with a digit; MS rows indented up to 12; "08.0" whole-question MS label; mark at the MS row's right edge; D&T 20/30/50 section check only for D&T-shaped papers). Every paper passes: sum of parts = cover, every part's MS row found, row marks checked where printed.
  A-level Geography AQA: geoa_aqa.py (copy of geo_aqa.py; a section with no instruction and one question is compulsory). Options fixed by the question titles printed on each QP (_tmp/geoa-aqa/qmap.json; Nov 2020/2021 Paper 2 Q4 and Sample set Paper 2 Q1-2 by position).
- Codes: Food = AQA's 3.x.y units with 3.x.y.z subs. GCSE Psychology = AQA's 3.1.1-3.2.4 (= paper sections) with our letter codes per row of AQA's content tables (3.1.1a ...; 3.1.4 continues into 3.1.4.1 Data handling). Sociology = AQA's 3.3.1-3.6.6 plus 3.7a-g (our letters per research-methods row). Geography = AQA's 3.1.1.1-3.2.5.7 (a fifth level shown under its 3.x.y.z).
  aqa_content_rows.py reads AQA content-table rows; where AQA stacks two headings against one block of text (e.g. Theories of depression / Interventions for depression) both rows get the whole block ("content shared with"). A first speclist had that text shifted onto the next row: all five Psychology packets were re-tagged with the corrected list before the re-check (first outputs kept in _tmp/ss-tag/out/old).
  Sociology "examine one strength/weakness of the research in Item X": settled by reading each Item (method + topic). Mini-lessons linked per unit: Psychology 8, Sociology 6, Geography 16 (lesson links 806 -> 836); none exist for GCSE Food.
- Tools: aqa_simple_cat.py (catalogue for numbered-paper AQA courses), aqa_content_rows.py, gcse-social/{gcse_ss_spec.py, batch_finalize.py, units/speclists}, food/{units, speclist}, geography-a/{geoa_spec_aqa.py, units, speclist}; template kit/template-ssG.txt. Work: _tmp/food-aqa, _tmp/psyg-aqa, _tmp/socg-aqa, _tmp/geoa-aqa, _tmp/ss-pack, _tmp/geoa-pack, _tmp/ss-tag/out (sA_*, sR_*, gA_*, gR, settled-gcse.json; also _tmp/_pack/ss-opus-out.tgz), _tmp/batch-final.
- Gaps: no June 2026 papers on AQA's pages yet; GCSE Psychology/Sociology/Food Nov 2020-2021 examiner reports mostly missing; Eduqas Food C560P not built (its papers sit behind the Eduqas portal; only third-party copies are public).
- This build ran on another session's uncommitted builder change of 22 Dec (INDEXED list: 10 science pages indexed, hub indexed, slim() for pages over 1.8 MB). GCSE Maths CCEA (2.67 MB) is slimmed by it: rebuilt after the usual restore so it keeps that change.
Second part of the batch (built 22 Dec, single Opus pass, pending_check true):
| course (data file) | page | spec | series | papers | parts | low |
|---|---|---|---|---|---|---|
| history-a-level-aqa | /past-papers/a-level/history/aqa/ | 7042 Version 1.6 (14 Oct 2021) | Nov 2020, Nov 2021, June 2022-2025, Sample sets 1-2 | 231 of 231 | 924 | 7 |
| history-a-level-edexcel | /past-papers/a-level/history/edexcel/ | 9HI0 Issue 4 (June 2026) | June 2017-2019, Oct 2020, Nov 2021, June 2022-2025 | 229 of 229 | 1,486 (69 structural: Paper 1 Q5) | 3 |
| geography-a-level-edexcel | /past-papers/a-level/geography/edexcel/ | 9GE0 Issue 6 (Dec 2024) | June 2018, 2019, Oct 2020, Nov 2021, June 2022-2025 | 24 of 24 | 373 | 13 |
- Checks: every paper passes. AQA History: cover code, Q01 (30) + two of Q02-04 (25 each) = 80. Pearson History: fixed question/option pattern per paper, 20 marks each, 60/40/60. Geography: printed question totals, options, 105/105/70. MS page found for every part. 0 History questions off their linked page. All 351 examiner-report links tested.
- Hand fixes: AQA Sample set 2 2P Q02 prints no mark (25 taken from the cover rule); Pearson June 2025 33 MS prints "22" for Q2; 9GE0 Nov 2021 P3 Q2(a) is two printed (2)s; 9GE0 June 2023 P2 MS prints "6(iii)"; June 2024 P2 MS labels 6(a)(iii) "6(aiv)"; two 9GE0 examiner reports only work under lowercase names (9ge0-01-pef-20201217, 9ge0-03-pef-20211216).
  Specification misprints corrected in the headings: AQA 1C "Henry VIII, 1485-1509" -> Henry VII; Pearson "predication", "of physical of". Pearson 2D.2 topic 3 heading is missing from the PDF text layer (read from the page image).
- Low-confidence re-check: done blind but with the MARK-SCHEME PAGES in the packet (this shows what unseen sources were about; use it again). 23 low, all settled in _tmp/ha-tag/settled.json, with the full AQA sources read for 2F Sample set 1 and 2J Nov 2021. June 2022 Paper 3 Q3 (SIDS) has no single topic: listed as "Synoptic".
- Board cross-check: the 9GE0 June 2023 Paper 2 mark scheme is the only one that prints Pearson's references. Of 17 parts with one, 16 first-pass tags shared a code with Pearson and 1 did not (6(a)(iii): 8B.1 v 8B.3). That paper now uses Pearson's printed codes; the two calculation parts of 6(a) follow 6(a)(iii).
- 5 of the Geography key ideas have no question yet: 2A.2, 2A.6, 2B.1, 5.2, 8A.6. Statistics-only parts are filed under the key idea of their data.
- Gaps: AQA has no Nov 2020 2C/2T and no Nov 2021 1B, 1E, 1F, 2C, 2K, 2M, 2T; its June 2023 1E question paper file is the large-print version. Pearson has no June 2018 1F, Oct 2020 32, Nov 2021 1B/2B/32; June 2026 needs a teacher sign-in. Source and extract booklets are inside Pearson's papers; Geography Resource Booklets are not linked. Only some examiner reports exist.
- Mini-lessons linked: History AQA 8, Edexcel 8; Geography 11.
- Tools: geoa_edexcel.py, geography-a/{geoa_spec_ed.py, geoa_pack_ed.py}, history/{hista_cat.py, hista_aqa.py, hista_ed.py, hista_spec.py, hista_pack.py, hista_finalize.py (all three courses)}, templates kit/template-{histaK,geoaE}.txt. Work: _tmp/hista-aqa, _tmp/hista-ed, _tmp/geoa-ed, _tmp/hista-pack, _tmp/ha-tag (tags; also _tmp/_pack/ha-opus-out.tgz), _tmp/ha-final.
- While the 22 Dec builder/science-page changes are uncommitted, restore reshuffled pages from a copy of the folder taken before the build, NOT from HEAD.
OCR (built 22 Dec; papers downloaded through Billy's Chrome after he ticked Cloudflare's box; single Opus pass, pending_check true):
| course (data file) | page | spec | series | papers | parts | low |
|---|---|---|---|---|---|---|
| history-a-level-ocr | /past-papers/a-level/history/ocr/ | H505 Version 3.2 (July 2026) | Nov 2021, June 2022-2025 | 284 of 285 | 1,071 | 2 |
| geography-a-level-ocr | /past-papers/a-level/geography/ocr/ | H481 Version 2.1 (June 2026) | same | 15 of 15 | 296 | 18 |
- Checks: every paper passes. History: Y1xx 30 + one of 20/20 = 50; Y2xx 10 + 20 = 30; Y3xx 30 + two of three 25s = 80. Geography: options equal, 66/66/108. All 166 examiners' report links tested. Every question is on its linked page.
- Gaps: June 2025 Y314 (German nationalism) left out: OCR's question-paper link (752160) serves the Y303 MARK SCHEME (check later whether OCR has fixed it). June 2024 Y105: OCR's server refuses the mark scheme (406), so its 3 questions have no mark-scheme link. Y211 (Mughal Empire) has no papers on OCR's page. No June 2026 papers. Sample materials exist (question paper and mark scheme in one PDF) but are not indexed. Resource booklets not linked.
- Hand fixes: Nov 2021 Y104 and Y113 page 4 has no text layer (Q2 and Q3 read from the page image); Nov 2021 Y311 Q4 mark-scheme page set by hand; June 2024 Y210 footers print Y201. Five Nov 2021/June 2023 covers are pictures (totals checked by pattern).
- Low confidence: settled by reading the mark schemes (_tmp/oc-tag/settled.json), not by a second tagger. Skill-only parts (June 2024 litter survey, OS map, soil figures) are listed under the topic as a whole.
- Our key form for Geography: OCR's topic number + its key idea (1.1.1.2a = topic 1.1.1, key idea 2.a). Key topics with no question yet: 14 in History, 5 in Geography (1.1.1.3a, 2.2.3.1a, 2.2.4.1a, 3.2.5a, 3.3.5b).
- Mini-lessons linked: History 8, Geography 14.
- HOW TO DOWNLOAD FROM OCR (much faster than one file at a time): once Billy has ticked the box in Chrome, run JavaScript in that tab: list a[href*="/Images/"] by series heading (A-level first, then AS with the same titles), fetch 4 at a time into memory, save ONE .bin plus an index .json to ~/Downloads, unpack with history/hista_ocr_cat.py.
- Tools: geoa_ocr.py, history/{hista_ocr_cat.py, hista_ocr.py, hista_ocr_spec.py (both subjects), hista_ocr_pack.py (both), hista_ocr_finalize.py (both)}, kit/template-ocrHG.txt. Work: _tmp/hista-ocr, _tmp/geoa-ocr, _tmp/oc-tag, _tmp/oc-final.
Nothing left in this batch. A rebuild also reshuffles tied sample-set rows on A-level and GCSE History AQA: restore them like the others.

## GCSE Design and Technology (built 18 Dec 2026; single Opus pass + low-confidence re-check, pending_check true)
| course (data file) | page | spec | series | papers | parts (rows) | low re-checked (same / settled) |
|---|---|---|---|---|---|---|
| design-technology-gcse-aqa | /past-papers/gcse/design-and-technology/aqa/ | 8552 Version 1.2 (6 June 2022; filestore copy; AQA's spec page lists the PDF without a version) | Nov 2020, Nov 2021, June 2022-2025, Sample set 1 | 7 of 7 | 256 (205 rows) | 16 (6 / 10) |
- Entries: AQA 67.2% of 75,705 (AQMR 2024-25). Only AQA built. Paper 1 is the only written paper (NEA not indexed); AQA keeps Nov 2020 onwards (files AQA-8552W-* to June 2023, AQA-85521-* from June 2024); no June 2026 yet; Nov 2020/2021 papers and MSs print June 2020/2021 (moved sittings; AQA's labels kept).
  No examiners' reports for Nov 2020 (AQA's "Nov 2020" report is the NEA one), Nov 2021 or the sample. NEA examiner reports are not linked.
- Checks (every paper passes, nothing dropped): all compulsory, cover 100 = Section A 20 (Q01-10 multiple choice) + B 30 + C 50, section totals checked; "[2 x 2 marks]" = 4; each part's MS row mark checked where printed (combined MS rows "20  1,2,3" serve each listed part; Sample set 1 Q18 MS splits 8 AO3 + 2 AO4).
- Codes: AQA's subsection numbers 3.1.1 ... 3.3.11 (3.1.6.1/3.1.6.2 kept as 3.1.6). Calculations filed under the subsection whose context they use (several to 3.3.9 Material management, which lists the quantity/area/volume calculations). No AQA GCSE D&T mini-lessons exist (only adventures), so none linked.
- Re-check: 16 low (6.3%: mostly calculations and figure-dependent parts); blind Opus re-check agreed on 6; 10 settled by reading the question against the spec (list in _tmp/dt-tag/out/settled.json, e.g. June 2025 Q24 production-cost comparison -> 3.2.7, Nov 2021 Q13 paint quantity/waste -> 3.3.9, Nov 2020 Q16.1 stock form + finish -> 3.2.6 and 3.2.9).
- Tools: dt_aqa_cat.py, dt_aqa.py, design-technology/{dt_spec.py, dt_finalize.py, units-*.json, speclist-*.txt}; template kit/template-dtA.txt. Work: _tmp/dt-aqa (resources.html, items.json, pdf, txt, m-dt.json), _tmp/dt-pack, _tmp/dt-tag/out (also _tmp/_pack/dt-opus-out.tgz), _tmp/dt-final.

## A-level Further Maths (built 16 Dec 2026; single Opus pass + low-confidence re-check, pending_check true)
| course (data file) | page | spec | series | papers in topic index | parts | low re-checked (same / one accepts other / settled) |
|---|---|---|---|---|---|---|
| further-maths-a-level-aqa | /past-papers/a-level/further-maths/aqa/ | 7367 v1.1 | June 2019, Nov 2020, Nov 2021, June 2022-2025 | 35 of 35 (+5 sample papers By year only) | 836 | 30 (15 / 14 / 1) |
| further-maths-a-level-edexcel | /past-papers/a-level/further-maths/edexcel/ | 9FM0 Issue 4 | June 2019, Oct 2020, Nov 2021, June 2022-2025 | 70 of 70 (10 partial) | 1488 | 51 (33 / 18 / 0) |
| further-maths-a-level-ocr | /past-papers/a-level/further-maths/ocr/ | H245 Version 2 (Oct 2025) | June 2019, Nov 2020, Nov 2021, June 2022-2025 | 42 of 42 (7 partial) | 1117 | 25 (16 / 9 / 0) |
- Entries (Ofqual Annual Qualifications Market Report 2024-25, data tables Table_10, A level certificates): Pearson 12,630 (69.8%), OCR 3,840 (21.2%: H245 1,900 + MEI H645 1,935), AQA 1,615 (8.9%); total 18,080.
- Public papers: AQA has no 2018 or June 2026 papers yet (Nov 2021 papers carry "Jun21" footers; AQA's own label kept). Pearson: June 2026 QP/MS need a teacher sign-in (302 to 404), not linked; no 2018 A level series; June 2019 3C/4C also has an "Unused Original" paper (ignored). OCR: June 2019 onwards; June 2026 not posted; Nov 2021 Statistics and June 2019 Statistics have post-exam corrections (the QP is linked, not the correction).
- Codes: AQA statement codes (A1 … J3, MA-ME, SA-SH, DA-DG), shown under AQA's sections. Edexcel: Pearson numbers 1.1 … per paper, so our codes put the paper first (CP-2.7, FP1-4.2, FS2-5.3, D1-2.2 …). OCR: reference codes; one tag per Subject Content group, named by its first reference (4.02a covers 4.02a-4.02d), as for H240.
  Card titles are the board's own statement wording, cut to the first clause; titles written by us only where the text layer lost formulae (AQA TITLE / Edexcel TITLE dicts, checked against rendered spec pages). No FM mini-lessons exist, so none are linked.
- Tools: tools/past-papers/fm_aqa.py (maths_pipeline + 7367 catalogue; "8(b)" without space; "[1 mark]" on the label line; merged-cell MS fallback "text line"),
  fm_edexcel.py (edexcel_pipeline --maths-al + FM CHANGES: "Qu/Qn/Questi on" MS headers, "1.(a)" and "3. (a)" labels, Decision answer-book copies ignored, roman-first questions "9. (i) (a) … (ii)" (ids 09(i)(a)), letters sharing one mark inside a roman part become one row, fraction lines "6 4 6" are not question rows, label search / previous-part MS fallback, question moved to the page that prints "N."),
  edexcel/ed_fm_cat.py + edexcel/catalogue-raw-9FM0.json (file names read in the built-in browser: A Level > Mathematics (2017), series by series),
  fm_ocr.py (ocr_pipeline with the catalogue from ocr/manifest-H245.txt; "Questio n" and "Qn." MS headers; stems pushed right by formulae), further-maths/fm_spec_{aqa,edexcel,ocr}.py (units + speclists),
  further-maths/fix_shifted_text.py (Pearson June 2019 Paper 1: part of the text layer is in a font shifted by 29 code points; decoded before splitting),
  further-maths/fm_finalize.py (merge: first pass fm{A,E,O}_*.json, re-check fm{A,E,O}R_*.json, settled-aqa.json; meta-*.json holds tag_basis/tagging and two OCR hand fixes).
  Templates kit/template-fm{A,E,O}.txt. Work folders _tmp/fm-aqa, _tmp/fm-ed, _tmp/fm-ocr, _tmp/fm-specs, packets _tmp/fm-pack; agent outputs _tmp/_pack/fm-opus-out.tgz.
- OCR download route this time: Claude in Chrome passed Cloudflare on its own (no tick needed); the A Level panel was saved as a manifest and the PDFs fetched as blobs into ~/Downloads (fmocr-*.pdf, 86 files + spec).
- Gaps:
  - Edexcel questions left out (MS rows not found): June 2019 4B Q7-8; Oct 2020 4C Q5; Nov 2021 P2 Q3, 3A Q8, 4C Q1; June 2022 3D Q7; June 2023 P1 Q5 and Q8, P2 Q4-5, 3B Q7; June 2025 4C Q5.
  - OCR questions/parts left out: June 2019 Y544 Q6(c)-(d); June 2022 Y543 Q8; June 2023 Y545 Q7(b)(iii), Q8(a)(ii); June 2024 Y540 Q8(a), Q9; June 2024 Y545 Q1(b), Q6(b)-(c); June 2025 Y545 Q4(b)(iii), Q8(a); Nov 2020 Y542 Q5(b)(ii).
  - OCR hand fix: June 2019 Y543 Q5 text order puts (b)(i) before "(b)": the [5] row is 05(b)(i) (renamed in meta-ocr.json).
  - AQA: none dropped. 1 low part settled by reading (Nov 2021 3M Q8(d) -> MC5).
  - Pearson Decision papers print spare copies of diagrams; text order on some option papers is jumbled (taggers matched by marks).
- Builder change (16 Dec): the course template now includes the Fredoka/Nunito preload lines added to every page by commit 6c7af48, so rebuilds reproduce the committed pages; part labels drop the leading zero for "Further Maths" too.

## A-level Economics (built 16 Dec 2026; single Opus pass + low-confidence re-check, pending_check true)
| course (data file) | page | spec | series | papers in topic index | parts | low re-checked (same / one accepts other / settled) |
|---|---|---|---|---|---|---|
| economics-a-level-aqa | /past-papers/a-level/economics/aqa/ | 7136 v1.3 (A-level content 4.1, 4.2) | Nov 2020, Nov 2021, June 2022-2025, Sample set 1 | 21 of 21 | 427 | 23 (13 / 10 / 0) |
| economics-a-level-edexcel | /past-papers/a-level/economics/edexcel/ | 9EC0 Economics A, Issue 2 | June 2017-2019, Oct 2020, Nov 2021, June 2022-2025 | 27 of 27 | 431 | 14 (12 / 2 / 0) |
| economics-a-level-ocr | /past-papers/a-level/economics/ocr/ | H460 Version 3.0 (June 2026) | Nov 2021, June 2022-2025 | 15 of 15 | 288 | 10 (7 / 3 / 0) |
- Entries (Ofqual AQMR 2024-25, Table_10, A level certificates, Economics): Pearson 22,825 (55.9%; Economics A 21,005 per Table_7, the rest Economics B), AQA 14,940 (36.6%), OCR 2,410 (5.9%), WJEC 620.
- Public papers: AQA keeps Nov 2020 onwards (no June 2026 yet). Pearson: June 2026 QP/MS/ER need a teacher sign-in (302), not linked; Nov 2021 Paper 2 and 3 MS: the first copy Pearson lists (9EC0_02/03_rms_20211216.pdf) is broken, the second copy (9ec0-02/03-rms-20211216.pdf) is linked. OCR: A Level series on OCR's page are Nov 2021 (sat Oct 2021) and June 2022-2025 (no 2020 A Level series, no Nov 2021 examiners' reports); June 2022 Papers 2 and 3 have post-exam corrections (the QP is linked, not the correction).
- Codes: AQA statement numbers 4.1.1.1 ... 4.2.6.5 under sections 4.1.1 ... 4.2.6. Pearson 1.1.1 ... 4.5.4 under 1.1 ... 4.5. OCR numbers Microeconomics and Macroeconomics separately (both 1.1 ... 5.3), so our codes carry the component: Micro-1.1 ... Macro-5.3 (units Micro-1 ... Macro-5). Paper 3 (AQA, OCR) and Pearson Paper 3 are synoptic: parts filed under the topic they centre on.
  Unit-level mini-lessons linked for all three boards (14 / 21 / 10); "part 2/3" lessons link via the builder's name matching where it can.
- Tools: eco_aqa.py (sequential "0 1" headers, Context 1/2 and essay-pair totals = 80, Paper 3 30 MCQ + 50, MCQ ms_page = KEY LIST page), eco_edexcel.py (geo_edexcel copy; "Answer ONE question from this section" -> section alternatives; "EITHER Question 1(d) OR 1(e)" -> part alternatives; a date "6 April 2023" or an indented bare number (chart label) is not a question header; any single part > 25 marks fails), eco_ocr.py (geo_ocr copy; "Answer (EITHER) Question 2 OR Question 3" pairs; MS search starts at the MCQ key; "4      650 units" question number split onto its own line; MS letter rows "   b" bracketed), eco_spec.py (speclists + units, all three), economics/eco_finalize.py, economics/meta-*.json.
  Templates kit/template-eco{A,E,O}.txt. Work folders _tmp/eco-aqa, _tmp/eco-ed, _tmp/eco-ocr, _tmp/eco-specs, packets _tmp/eco-pack, agent outputs _tmp/_pack/eco-opus-out.tgz (also _tmp/eco-tag/out).
- Pearson pages: Pearson prints a data question's list of parts on the extract page, then each part on its own page. The first parse (out-v1.json) is kept for every part; only June 2024 P2 Q6 and Nov 2021 P2 Q6 come from the fixed parse (the first parse took a chart label "6" for Question 6 and made one 50-mark part; both now split into (a)-(e) and were tagged separately, ecoE_5).
- OCR download route: Billy ticked Cloudflare in his Chrome; Claude in Chrome saved a manifest + 48 PDFs (ecoocr-NN-<file>.pdf) into ~/Downloads (read-only access). The manifest's series column is wrong (my script took the first heading for every link); series were set from the link order and checked against every cover.
- Gaps / notes:
  - Nothing dropped on any board. Pearson June 2017 Paper 1 Q3(b)(i)-(ii) are one row (3(b), 2 marks), as the mark scheme marks them.
  - Many parts depend on extracts, figures or the AQA Paper 3 insert, which are not in the text: those were tagged from the question wording (taggers flagged several MCQs whose figures were missing).
  - Paper 1 data parts that only ask for a calculation are filed under the concept measured (sometimes a macro index-number code on a micro paper).
- AQA sample set (2015 specimen) is in the topic index (it parsed and passed all totals).

## A-level Business (built 16 Dec 2026; single Opus pass + low-confidence re-check, pending_check true)
| course (data file) | page | spec | series | papers in topic index | parts | low re-checked (same / one accepts other / settled) |
|---|---|---|---|---|---|---|
| business-studies-a-level-aqa | /past-papers/a-level/business/aqa/ | 7132 Version 2.0 (June 2023; 3.1.1 ... 3.10.4) | Nov 2020, Nov 2021, June 2022-2025 (+ Sample set 1) | 19 of 21 | 264 | 25 (16 / 9 / 0) |
| business-studies-a-level-edexcel | /past-papers/a-level/business/edexcel/ | 9BS0 Issue 1 (1.1.1 ... 4.4.3) | June 2017-2019, Oct 2020, Nov 2021, June 2022-2025 | 27 of 27 | 252 | 20 (15 / 5 / 0) |
- Course ids follow the site's lesson files (business-studies-a-level-*); subject "Business", so the pages sit at /past-papers/a-level/business/.
- Entries (Ofqual AQMR 2024-25, Table_10, Business studies): Pearson 21,320 (52.3%), AQA 14,840 (36.4%), WJEC 3,670 (9.0%), OCR 925 (2.3%). OCR H431 not built (small).
- Gaps: AQA Sample set Paper 1 (its multiple-choice key is not found in the sample MS) and Paper 2 (parts found add to 86 of 100) are By year only; AQA has no June 2026 papers yet. Pearson June 2026 needs a teacher sign-in (not linked). Nothing else dropped.
- AQA 7132 Version 2.0 names no Hofstede, Balanced Scorecard, experience curve or Blake Mouton (checked in the spec text), but papers (including June 2024) ask about them: filed under the nearest subsection, said in tag_basis.
- Tools: bus_aqa.py (geo_aqa copy: two-digit option numbers, MCQ key rows "   2      D" without the leading zero, MS rows "1   6"), eco_edexcel.py reused for 9BS0 (from June 2022 Pearson's layout text loses Q2's part labels: a paper whose split has a part > 25 marks is retried on pdftotext -raw text, txt/<id>_QPR.txt; "2 4 15 Year 3 0.751" table rows are not question headers; Economics re-parse unchanged), bus_spec.py (speclists + units), economics/eco_finalize.py with business/meta-*.json.
  Templates kit/template-bus{A,E}.txt. Work folders _tmp/bus-aqa, _tmp/bus-ed, packets _tmp/bus-pack, agent outputs _tmp/_pack/bus-opus-out.tgz (also _tmp/bus-tag/out).
- Unit-level mini-lessons linked: AQA 10, Pearson 20.

## GCSE Religious Studies A (built 17 Dec 2026; single Opus pass + low-confidence re-check, pending_check true)
| course (data file) | page | spec | series | papers in topic index | parts | low re-checked (same / one accepts other / settled) |
|---|---|---|---|---|---|---|
| religious-studies-gcse-aqa | /past-papers/gcse/religious-studies/aqa/ | 8062 Version 1.3 (1 Sept 2025) | Nov 2020, Nov 2021, June 2022-2025, Sample set 1 (from 2026) | 62 of 62 | 970 | 19 (14 / 5 / 0) |
- Entries (AQMR 2024-25, Table_8): AQA 137,225 (59.0%), WJEC 50,840 (21.9%, Eduqas + WJEC), Pearson 39,555 (17.0%), OCR 5,035. Only AQA A built (Eduqas B and Pearson B later if wanted).
- Papers: components 11 Buddhism, 12 Catholic Christianity, 13 Christianity, 14 Hinduism, 15 Islam, 16 Judaism, 17 Sikhism (one booklet per religion: Q01 Beliefs, Q02 Practices; cover 51 = 24 + 24 + SPaG 3), 2A Themes A-F (four answered), 2B Themes A-F (two) + G, H St Mark's Gospel (cover 96 + 3 SPaG).
  AQA's titles confirm 12 = Catholic Christianity, 13 = Christianity in every series (spec order is the reverse: 3.1.2 Christianity, 3.1.3 Catholic Christianity); every cover's 8062/NN checked. Nov 2021 has no component 12 paper. The June series are sat in May; the Nov 2020 papers are the cancelled May 2020 papers (dated May 2020).
  2026 sample set uses the new format (1, 1, 4, 6, 12 per question; AQA "Summary of changes June 2026"); older papers 1, 2, 4, 5, 12. rs_aqa.py requires every question = 24 either way, plus the cover totals; all 62 papers pass, nothing dropped.
  2A and 2B print the same Theme A-F questions in a series, so those questions appear twice on the topic cards (once per paper), as on AQA's own papers.
- Codes: AQA numbers to section level only (3.1.1.1 … 3.2.2.2); our codes add a letter per top-level bullet (231 tags). The section is fixed by paper and question (finalize check rs_unitcheck.py: 0 outside). Bullet parsing note: sub-bullets are recognised by "parent ends with ':' or sub-bullet starts lower case", not by indent (indents change across page breaks; Hinduism uses 2/4). A first parse split sub-bullets wrongly in Hinduism and Themes C, D, F: those 280 parts were re-tagged with the corrected speclist before the re-check (first-pass outputs kept in _tmp/rs-tag/out rsA_*, re-tags rsB_*, rsD_*; merged rsfinal/rsC_1.json).
  June 2023 Paper 2 prints theme headings without question numbers ("Theme A: …"): rs_aqa.py assigns a bare heading to the next question.
- Unit-level mini-lessons linked: 22 (religion beliefs/practices and Themes A-H).
- Tools: rs_aqa_cat.py, rs_aqa.py, rs_spec.py, religious-studies/{meta-aqa.json, rs_unitcheck.py}; template kit/template-rsA.txt; work _tmp/rs-aqa, _tmp/rs-specs, packets _tmp/rs-pack(2,3), outputs _tmp/_pack/rs-opus-out.tgz (also _tmp/rs-tag).

## GCSE Business (built 17 Dec 2026; single Opus pass + low-confidence re-check, pending_check true)
| course (data file) | page | spec | series | papers in topic index | parts | low re-checked (same / one accepts other / settled) |
|---|---|---|---|---|---|---|
| business-studies-gcse-aqa | /past-papers/gcse/business/aqa/ | 8132 Version 1.0 (19 Aug 2016; 3.1.1 ... 3.6.4) | Nov 2020, Nov 2021, June 2022-2025, Sample set 1 | 14 of 14 | 360 | 17 (12 / 5 / 0) |
| business-studies-gcse-edexcel | /past-papers/gcse/business/edexcel/ | 1BS0 Issue 2 (July 2022; 1.1.1 ... 2.5.4) | June 2019, Nov 2020, Nov 2021, June 2022-2025 | 14 of 14 | 378 | 15 (12 / 3 / 0) |
| business-studies-gcse-ocr | /past-papers/gcse/business/ocr/ | J204 Version 2.0 (Jan 2026; 1.1 ... 6.3) | Nov 2021, June 2022-2025, Sample set 1 | 12 of 12 | 409 | 8 (6 / 2 / 0) |
- Entries (Ofqual AQMR 2024-25, Table_8, GCSE Business studies): Pearson 71,900 (56.5%), AQA 28,220 (22.2%), OCR 22,785 (17.9%), WJEC 4,325 (3.4%). OCR J204 built.
- Public papers: AQA keeps Nov 2020 onwards (the Nov 2020 papers print "June 2020"; AQA's own label kept), no June 2026 yet; no examiners' reports for June 2024 or Nov 2021. Pearson: June 2019 onwards (first exams 2019; no June 2020 papers, only grade characteristics);
  June 2026 QP/MS/ER sit under /content/dam/secure/ (teacher sign-in), not linked; Nov 2021 Paper 2 examiners' report is listed twice (first copy linked).
- Checks: every paper's parts add to the cover's 90. AQA MS rows "1.7 <wording>" + "[n marks]" (2015 sample "01.7"); MCQ = answer-key rows ("1.1  B"), 1 mark. Pearson: eco_edexcel.py with new flags --max-part 12 (a part over 12 marks means lost labels) and --ms-labels (each question's part labels must match the MS rows "6(a)"; on a mismatch the -raw text is tried). Without them June 2024 Papers 1-2 and June 2025 Papers 1-2 had silently merged parts (e.g. Q6(a)-(c) as one 12-mark part); with them all 14 papers have 27 parts and match the MS (June 2024 P1/P2, June 2025 P1/P2 use the -raw text). A-level Economics/Business behaviour unchanged (flags default off, max-part 25).
- Codes: the boards' own subsection numbers; titles AQA headings / Pearson left-column titles. Unit-level mini-lessons: AQA 6 (one per section), Pearson 10 (two theme lessons: Theme 1 on Topics 1.1-1.5, Theme 2 on 2.1-2.5).
- Tools: busg_aqa_cat.py, busg_aqa.py, busg_spec.py (AQA + Pearson; OCR to add), business-gcse/meta-*.json; economics/eco_finalize.py now takes "level" from the meta file (default A-level). Pearson catalogue: read in the built-in browser from the course-materials page (Exam materials, EXPAND ALL), saved as _tmp/busg-ed/raw.txt; MS/ER = first file dated after the QP in the same component.
  Templates kit/template-busg{A,E}.txt. Work folders _tmp/busg-aqa, _tmp/busg-ed, _tmp/busg-specs, packets _tmp/busg-pack, outputs _tmp/_pack/busg-opus-out.tgz (also _tmp/busg-tag/out).
- OCR J204: Billy ticked Cloudflare; Claude in Chrome saved busocr-manifest-all.txt and 22 PDFs (busocr-NN-<file>.pdf) + spec into ~/Downloads; no duplicates; series and component checked on every cover (Nov 2021 MSs say "Autumn 2021"). No 2020 series, no Nov 2021 examiners' reports, June 2026 not posted.
  Parser busg_ocr.py (eco_ocr copy; text fixes listed in its header). Every paper = cover 80 (Section A 15 MCQ + Section B three case studies).
  June 2022 Paper 2: two pages of OCR's PDF are images with no text layer (the cover and page 4, Questions 7-9). Both were read with tesseract (_tmp/busg-ocr/ocrimg): the cover total (80) from ocrimg/cover_June2022_2.txt;
  page 4's text was put into txt/June2022_2_QP.txt with the numbers 7, 8, 9 written in (OCR missed the margin numbers; order fixed by Q6 and Q10 either side and the three answer boxes). Q18's case text was removed from that PDF for copyright; tagged from the questions.
  Topic 7 (interdependent nature of business, synoptic, no subtopics) is not a tag: such parts filed under the subtopic they centre on. Lessons: 2 component-level OCR lessons linked across Topics 1-3 and 4-6.
- Gaps: none dropped. Case material is on the QP pages (AQA, Pearson) and was read with the question; Pearson June 2023-2024 QPs include a source booklet in the same PDF.

## A-level Sociology (built 16 Dec 2026; single Opus pass + low-confidence re-check, pending_check true)
| course (data file) | page | spec | series | papers in topic index | parts | low re-checked (same / one accepts other / settled) |
|---|---|---|---|---|---|---|
| sociology-a-level-aqa | /past-papers/a-level/sociology/aqa/ | 7192 Version 1.2 (14 Oct 2021) | Nov 2020, Nov 2021, June 2022-2025, Sample set 1 | 21 of 21 | 252 | 19 (13 / 6 / 0) |
| sociology-a-level-ocr | /past-papers/a-level/sociology/ocr/ | H580 Version 2.2 (Dec 2026) | Nov 2021 (sat Oct 2021), June 2022-2025, Sample set 1 (SAMs Version 2.0, March 2026) | 18 of 18 | 180 | 2 (2 / 0 / 0) |
- Entries (Ofqual AQMR 2024-25, Table_10, A level certificates, Sociology): AQA 36,095 (88.2%), OCR 3,240 (7.9%), WJEC 1,565 (3.8%; WJEC and Eduqas together), Pearson 0; total 40,900.
  OCR built (larger share than OCR Economics, which was built); Eduqas not built (small, and not separable from WJEC in the table).
- Public papers: AQA keeps Nov 2020 onwards; no June 2026 yet; no June 2025 Paper 1 examiner report on AQA's page (Papers 2 and 3 have one). OCR: no 2020 series, no Nov 2021 examiners' reports, June 2026 not posted.
  OCR's sample assessment materials are one PDF per component (QP then mark scheme from the page "Sample Mark Scheme"): QP and MS link to the same file.
- Structure and checks: AQA Papers 1 and 3: six compulsory questions = 80. AQA Paper 2: Section A topics A1-A4, Section B topics B1-B4, three questions each; every topic = 40, 4+4 topics, cover 80. MS row: the question number with the margin mark equal to the QP bracket (2015 sample MSs: the repeated "[n marks]" bracket).
  OCR: H580/01 Section A + one of three options = 90; H580/02 all compulsory = 105; H580/03 Section A + one of three options = 105; options equal. MS row: question number with the same mark beside it; where OCR's Marks column is empty in the text layer (June 2025 01 Q4, June 2023 03 Q3 and Q12, June 2022 03 Q12, Nov 2021 01 Q4) the row is matched by the question's first five words instead. Every paper passed; nothing dropped on either board.
- Codes: AQA numbers the content only to subsection level (4.1.1 Education ... 4.3.2 Theory and Methods) with unnumbered bullets; our codes add a letter per bullet in AQA's order (4.1.1a ...; 4.1.2 Methods in Context = 4.1.2a). Theory and Methods is printed twice with identical bullets: taggers used 4.1.3 codes and soc_finalize moves Paper 3 tags to 4.3.2 (same letter). Card titles = AQA's bullet wording cut at ", including" (and at ";" when still over 120 characters).
  OCR: Key questions within each section/option: 1A.1 ... 1B3.2, 2A.1 ... 2B.2, 3A.1 ... 3B3.4 (28 tags; titles = OCR's Key question wording, typed in soc_spec_ocr.py and checked against each row's start). soc_finalize checks every tag sits in the part's own unit (Paper 2 topic / OCR option): 0 outside.
  Unit-level mini-lessons linked: AQA 13 units (Education with Theory and Methods lesson on 4.1.1-4.1.3; Crime and Deviance with Theory and Methods lesson on 4.3.1-4.3.2), OCR 10.
- Tools: soc_aqa_cat.py (catalogue from AQA's page), soc_aqa.py (psy_aqa-style sequential headers, topic headings "Topic A1 ..."), soc_ocr.py (catalogue from the Chrome manifest + local PDFs; parser), soc_spec.py and soc_spec_ocr.py (speclists + units), sociology/soc_finalize.py, sociology/meta-*.json.
  Templates kit/template-soc{A,O}.txt. Work folders _tmp/soc-aqa, _tmp/soc-ocr (pdf/ holds the OCR PDFs and manifests), _tmp/soc-specs, packets _tmp/soc-pack, agent outputs _tmp/_pack/soc-opus-out.tgz (also _tmp/soc-tag/out).
- OCR download route: Billy ticked Cloudflare; Claude in Chrome walked the A Level panel in DOM order (series heading -> links), saved sococr-manifest-all.txt (with examiners' reports) and sococr-manifest.txt, and fetched 33 PDFs as blobs (sococr-NN-<file>.pdf) plus the spec (sococr-spec-...) into ~/Downloads (read-only access). No duplicates. Series and component confirmed on every cover (exam date + H580/0n; MS titles "June 20xx" / "Autumn 2021").
- Many parts depend on Items/Sources not tagged separately; the taggers judged from the question wording. OCR's 28 Key questions are broad, so OCR cards are coarse (that is the spec's own granularity).

## CCEA (built 9-10 Dec; second check done 15 Dec: every course now model-double, pending_check removed)
Second check (15 Dec): a blind Fable pass over the same packets (/tmp/f in the cloud container; outputs f_<course>__<packet>.json, saved on the Mac as
_tmp/_pack/ccea-fable-out.tgz). Compared at the section level shown on the page: 18,696 parts; 18,279 agree, 403 settled because one pass listed the
other's section as also acceptable, 14 genuine disagreements settled by reading the question against the specification (chemistry GCSE 1,
chemistry A-level 8, GCSE maths 3, Double Award 2; list in _tmp/_pack/ccea-disagreements.json). Net topic changes on the pages: 25 parts.
Several A-level chemistry/physics/biology multiple-choice and synoptic parts have no good home in their unit's sections (both passes flagged them low);
they keep a best-fit section.
CCEA mark schemes print no spec references, so all tags come from a model.
| course | spec | parts | papers in topic index | gaps |
|---|---|---|---|---|
| GCSE Physics | 1210 | 1225 | 30 (Units 1-2, 2018-2026) | 2023 U2F Q4 (shared mark) |
| GCSE Chemistry | 1110 | 1200 | 29 | 2018 Unit 1 Higher QP not on CCEA's page |
| GCSE Biology | 1010 | 1029 | 25 | CCEA has no QPs for 2026 Units 1-2 or 2018 U1H; 2019 U2F Q8, 2019 U2H Q11 dropped |
| A-level Physics | 1210 | 1249 | 36 (AS1, AS2, A2 1, A2 2; 2017-2026 + 2022 reserve) | 2019 A2 1 Q6 |
| A-level Chemistry | 1110 | 1806 | 36 | parts dropped: 2018 A21 (8), 2019 AS2 (39), 2022 A22 (41), 2022 AS2 (49), 2023 A21 (9), 2023 A22 (17), 2024 A21 (11), 2022 reserve A22 (41) |
| A-level Biology | 1010 | 1313 | 33 | 2021 AS2 and 2026 AS2 by year only; 2019 A21 Q7, 2023 AS1 Q7 |
| GCSE Maths | 2210 | 5057 | 158 (M1-M8, Summer 2018-Summer 2026, January and November series too) | see GCSE Maths gaps below |
| GCSE Double Award (page: Combined Science) | 1370 | 5253 | 175 (B1 C1 P1 B2 C2 P2, March/Nov/Summer 2018-2026) | see Double Award gaps below |
| A-level Maths | 2210 | 564 | 22 | CCEA's own links are broken (403) for 2019 AS1/AS2/A2 2 and 2021 AS1/AS2/A2 2 QPs: not linked; 2022 AS1 by year only; small drops in 2023-2026 |
- Practical units (GCSE Unit 3 Booklets A/B; GCE AS 3 / A2 3; Double Award Unit 7 Booklets A/B) are listed By year only, not tagged.
- GCSE Maths gaps: Summer 2021 M2F QP link broken on CCEA's page (paper not used); November 2026 (12 papers) have no mark schemes yet, By year only;
  left out (marks do not add up): Nov 2021 M3H, Nov 2021 M4H, Summer 2021 M4H, Summer 2025 M51F, Summer 2025 M61F;
  questions dropped: Jan20 M1F Q13, Jan20 M2F Q7, Nov22 M1F Q9, Nov22 M2F Q1, Nov23 M1F Q30-31, Nov23 M61F Q8, Nov24 M1F Q5-6, Nov25 M1F Q1-2,
  Nov25 M82H Q6, S22 M1F Q8, S23 M61F Q1, S25 M62F Q13, S25 M72H Q9, S25 M82H Q3, S26 M1F Q11, S26 M2F Q4, S26 M81H Q3-4, S26 M82H Q1,2,5,6.
  Modified (MV18/MV24/ML) and Irish-medium versions are not included (Standard only).
  Topics: the spec does not number its content; each unit has three areas (Number and algebra, Geometry and measures, Handling data), our keys
  monenumber … meightdata (letters only, shown as names). Units are cumulative, so a part on an M8 paper can be tagged to M1-M8 content
  (paper_topics in units-maths-gcse.json). Template: kit/template-ccea-gcse-maths.txt. All three CCEA GCSE maths mini-lessons link from each unit.
- Double Award gaps: mark schemes with no QP on CCEA's page: Nov 2019 B1F, Summer 2026 B2F and P2H, Summer 2019 Unit 7 Physics B F;
  March 2020 P1F QP is only under a non-standard link (/sites/default/files/filefield_paths/...), not used; duplicates on CCEA's page ignored
  (March 2024 P1F QP, Summer 2021 7 Chem A H, Summer 2024 7 Phys B H MS and F QP: first copy used; not checked which is right);
  November 2026 B1/C1/P1 (6 papers) no mark schemes yet; left out: March 2018 B1H; questions dropped: M18 B1F Q8, M18 P1F Q5, M22 B1H Q3,
  M23 C1F Q4, M23 C1H Q4, M26 B1F Q7, M26 B1H Q2, N22 B1F Q6, N22 B1H Q7-9, N23 B1H Q6-8, N24 B1H Q3,7-9, N24 C1H Q6, N25 B1F Q2,
  S18 B1H Q7-10, S19 B1F Q4, S19 C2H Q3-5, S21 B2H Q8, S21 C1H Q6, S26 B1H Q5.
  Codes: CCEA's statement numbers with the subject letter in front (B1.2.3 = Biology 1.2.3; section B1.2). Speclists come from the spec text
  (make_units_da.py; tiers and titles from spec-v3, counts checked per section). No DA mini-lessons exist, so none are linked.
- GCSE sciences tag at statement level (stmt, e.g. 1.2.17; unnumbered prescribed practicals get our code 1.7.pp1) and show the section (1.2).
  GCE sciences tag at section level (4.3). GCE Maths topics are unnumbered in the spec: our own lower-case keys (asalgebra…) shown as names only.
- Builder change (10 Dec): SERIES_ORDER puts "Summer Reserve 2022" after "Summer 2022" (it was a tie, so the order flipped between builds).
  Note: past-papers/gcse/computer-science/aqa/index.html also has a tied series order and can differ between builds (pre-existing).
- By-year columns on CCEA A-level pages list A2 before AS (alphabetical); cosmetic, not fixed.

## How CCEA works (tools/past-papers/ccea/)
- Catalogue: CCEA's past-papers page loads /sites/default/files/qualification/<id>.json, which scripts cannot fetch (403).
  Ids: Physics 575, Chemistry 468, Biology 7, Double Award 584, GCSE Maths 504, GCE Biology 43, GCE Chemistry 467, GCE Physics 574, GCE Maths 502.
  In the built-in browser, the JSON is encoded compactly (dir + title dictionary + codes) and copied into catalogue-<course>.txt, checked by SHA-256
  against the browser copy. The PDFs download with plain curl. Spec PDFs: /downloads/docs/Specifications/... (texts in _tmp/ccea-specs/).
- Parser changes 10 Dec (evening), gated to --scheme maths/da, so sciences and GCE are unaffected (GCSE Physics/Chemistry/Biology rerun: parts and papers identical):
  maths: MS labels "10 b54" at the margin; QP labels "11 6% of…" and right-shifted pages; "[3]]" typo; MS label lost in the text layer → next margin number (q+2) accepted;
  da: the tick glyph "tick [3] in/to" is not a mark; maths and da: each question's marks are checked against the mark scheme's printed question total (mismatch → question dropped).
  All schemes: the pdfplumber white-mark scan is cached beside each text file (<txt>.vis.json, keyed by PDF size) so reruns fit in a 3-minute call.
- Parser: ccea_pipeline.py --scheme sci3|gce|maths|da (run.sh in each _tmp/ccea-<course>/). It skips white (unprinted) "[n]" marks,
  periodic-table pages and pages after "THIS IS THE END OF THE QUESTION PAPER", counts table-cell marks, gives Section A multiple choice 1 mark each,
  reads MCQ answer keys in mark schemes, and refuses CCEA links that return an error page.
  After any parser change, check Physics/Chemistry/Biology GCSE outputs are unchanged (see /tmp/regress.sh pattern: rerun and compare JSON).
- Units/speclists: make_units.py (GCSE, from classcraft/_data/spec-v3), make_units_gce.py (+ titles-*.json), make_units_gce_maths.py.
- Tagging: kit/template-ccea-sci.txt (GCSE, statement codes) and template-ccea-gce.txt (GCE, section codes); merge with ccea_finalize_single.py.

## Next: build order (agreed 15 Dec 2026, by entry numbers and how well each subject sorts by topic)
Entry figures: Ofqual provisional entries, England, summer 2026. Before each build, check how many years of papers each board
has public (AQA ~3 years, Pearson back to 2017, OCR 5 years) and which board leads the subject; report any gaps.
1. DONE 16 Dec: GCSE Geography AQA (8035), Edexcel B (1GB0), OCR B (J384).
2. DONE 16 Dec: A-level Further Maths AQA (7367), Edexcel (9FM0), OCR A (H245). See the Further Maths section.
3. DONE 16 Dec: A-level Economics AQA (7136), Edexcel A (9EC0), OCR (H460). DONE 16 Dec: A-level Business AQA (7132), Edexcel (9BS0). Entries 46,365 and 43,395.
4. DONE 16 Dec: A-level Sociology AQA (7192) and OCR (H580). Entries 41,840.
5. DONE 17 Dec: GCSE Religious Studies (AQA A 8062) and GCSE Business (AQA 8132, Edexcel 1BS0, OCR J204). Entries 240,945 and 141,135.
   Checks done 16 Dec (late night), nothing built yet; AQA resource pages saved in _tmp/rs-aqa and _tmp/busg-aqa:
   - Entries (Ofqual AQMR 2024-25, Table_8, GCSE certificates): Religious studies AQA 137,225 (59.0%), WJEC 50,840 (21.9%, Eduqas + WJEC Wales), Pearson 39,555 (17.0%), OCR 5,035 (2.2%); total 232,660.
     Business studies Pearson 71,900 (56.5%), AQA 28,220 (22.2%), OCR 22,785 (17.9%), WJEC 4,325 (3.4%); total 127,225. OCR J204 is nearly AQA's size: decide whether to add it.
   - AQA RS A 8062: QP+MS for Nov 2020, Nov 2021, June 2022-2025 (Paper 1 components 11-17, one per religion, and 2A Themes, 2B Textual studies); Nov 2021 has no component 12 paper; Nov 2021 and Nov 2020 lack most examiners' reports.
     New Sample set 1 "from 2026" for every component (Mar 2025) and AQA's "Summary of changes June 2026": content unchanged, but each section's question format changes from 1, 2, 4, 5, 12 marks to 1, 1, 4, 6, 12 (the 2-mark question becomes a 1-mark give/name; 5-mark becomes 6-mark with a source of authority). Totals checks must allow both formats.
     WATCH the component numbering: AQA's 2026 sample titles give 12 = Catholic Christianity and 13 = Christianity; check every cover rather than trusting the number. Spec version not yet checked.
   - AQA Business 8132: QP+MS for Nov 2020, Nov 2021, June 2022-2025 (Papers 1 and 2), plus Sample set 1; no examiners' reports for June 2024 or Nov 2021. Spec version not yet checked. bus_aqa.py (A-level) is the closest parser.
   - Pearson Business 1BS0: catalogue still to be read in the browser (as for 9BS0); eco_edexcel.py is the closest parser.
6. DONE 17 Dec: GCSE English Literature AQA (8702) and Edexcel (1ET0), indexed by SET TEXT (see its section). The set-text layout ("index": "set text") is reusable for A-level English Literature.
7. DONE 18 Dec: GCSE History (AQA 8145, Edexcel 1HI0), indexed by OPTION (see its section).
Added 17 Dec 2026 (Ofqual AQMR 2024-25 certificates, Table_8 GCSE / Table_10 A level; written papers only, NEA/coursework not indexed):
8. DONE 18 Dec: GCSE Design and Technology AQA 8552 (see its section).
9. DONE 22 Dec: GCSE Food Preparation and Nutrition AQA 8585 (Eduqas C560P: papers not public, not built). See 'Batch 22 Dec'.
10. DONE 22 Dec: GCSE Psychology AQA 8182 and GCSE Sociology AQA 8192. See 'Batch 22 Dec'.
11. A-level History: AQA 7042 (45.1%) and Edexcel 9HI0 (30.6%) of 40,305 DONE 22 Dec, by option; OCR H505 (24.3%) DONE 22 Dec.
12. A-level Geography: AQA 7037 DONE 22 Dec; Edexcel 9GE0 (40.6%) DONE 22 Dec; OCR H481 (14.4%) DONE 22 Dec.
After these: A-level English Literature (34,430; set-text layout from item 6), A-level Politics (Edexcel 9PL0 77.6% of 20,195), A-level Computer Science (OCR H446 68.4% of 17,995).
Later: CCEA versions of the above. Leave out: GCSE English Language (same question types every year, a topic index adds little),
AP (College Board refuses use with AI, so tagging would have to be by hand), IB (papers not free), Art, PE, languages (coursework/audio).
Every new course: one Opus pass plus a low-confidence re-check (TAGGING POLICY above); pending_check stays true.

## CCEA upkeep
- GCSE Maths and Double Award done 10 Dec (catalogue-maths-gcse.txt, catalogue-double-award-gcse.txt; Standard papers only).
- When CCEA posts the November 2026 mark schemes, re-read both catalogues in the browser and rerun (_tmp/ccea-<course>/run.sh, then tag only new parts).
- GCSE Computer Science (AQA, OCR, Edexcel): no Fable pass (policy above); at most a low-confidence re-check if Billy wants it.

## Tagging kit (this folder)
- Packets: mkpack_psy.py <m-json> <workdir with txt/<id>_QP.txt> <outprefix> - <maxparts>. m-json parts need _new=True plus section and topic keys (may be empty).
- Agent prompt: "Read your full task instructions from template-X.txt and follow them exactly. SPECLIST: … PACKET: … OUTFILE: …"
- Output: [{paper, part, primary, also_ok, confidence}].
- Copy the kit to /tmp/tag (templates) and /tmp/tag2 (mkpack scripts) before use; the templates refer to those paths.
- The builder's tagging note claims a second check only if the tagging string contains "checked".

## Running long jobs on Billy's Mac shell
- Background processes are killed when a device_bash call ends; run run.sh in the foreground with `timeout 172` and rerun (downloads and the white-mark scan are cached).
- Prefetch PDFs in parallel: exec the pipeline up to "# 2. download" to list URL/file pairs, then xargs -P 10 curl (see 10 Dec session).
- Tagging agents run in the cloud container: tar packets + speclists + templates, stage, extract to /tmp/tag, run up to 20 agents at once, tar /tmp/tag/out back.

## 16 Dec 2026: two changes made directly to the built pages (site audit V14, V18)

- **Tier in the link and "Copy link" (V14).** The page script now reads `?tier=F|H`, writes it to the address bar when a tier is chosen, and adds a "Copy link" button to each topic card. The change is in `build-past-papers.py` (page template) and was applied to all 54 built pages with the same text replacement, so a rebuild keeps it.
- **AQA A-level Psychology, Research Methods links (V18).** In `past-papers/a-level/psychology/aqa/index.html` the four 3.2.3 sections now link to Part 1; Parts 2 and 3; Part 4; Part 4 `#m3`. This was edited in the built page only: the units file that holds each subsection's `lesson` was not in the site folder. **Make the same change in that units file before rebuilding this course, or the rebuild will put all four links back to Part 1.** The builder allows one `lesson` per subsection, so the second link on 3.2.3.1 (Part 3) needs either a builder change or to be dropped.
- Still to do (January): the other 59 links that point at part 1 of a multi-part lesson.
