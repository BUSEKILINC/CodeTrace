# Moderated usability test — CodeTrace 1.3
Status: **protocol ready; no external students tested yet**.
Recruit 5–8 consenting adult students with different C experience. Participation voluntary, anonymous IDs P01 etc., no grades, recording only with explicit permission. Use a fresh browser profile.

## 20-minute session
1. Baseline: five-node tree 50,20,70,10,30. Predict In-order output and explain what happens after returning from 30.
2. Navigation: find In-order; step through traversal, identify caller and next source line after node 30 exits.
3. Workshop: solve node count without revealing solution, run tests, interpret failures, retry.
4. Debugging: paste a NULL-pointer example; explain the error and correction. Distinguish browser interpretation from local GCC.
5. Analysis: find a module to review and explain what “no data” means.
6. Post-test: different tree 8,3,12,1,6. Predict output and explain caller continuation.

## Metrics
Record task success (independent/assisted/unable), elapsed seconds, misleading labels, wrong clicks, ease 1–7; score baseline/post-test 0 incorrect, 1 partial, 2 output + caller explanation correct. Report number of participants, medians and anonymous observations rather than unsupported claims. Ask what helped, what was confusing, whether error feedback was clear and whether they would use CodeTrace for an exam. Do not invent results. Fill usability-results.csv after voluntary tests. Prioritize fixes from real observations.

## Türkçe
Katılımcının önce kendi başına çözmesine izin ver; yardım gerekiyorsa kaydet. Analiz yüzdesinin sınav notu olmadığını anlat. Veriler anonim kalsın. Gerçek katılımcı olmadan sonuç tablosu doldurulmaz.
