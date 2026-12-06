"""출제 명세표 검사: 문제 구성이 기출의 요구 구조 목표를 채우는지, 못 채우면 이유가 있는지."""
import copy
import json
import tempfile
import unittest
from pathlib import Path

import _util
from check_blueprint import check, exam_stats

BP = json.loads((_util.REPO / "시험결과" / "출제명세표.json").read_text(encoding="utf-8"))


def manifest(levels, dates=None):
    dates = dates or ["0101"] * len(levels)
    return {
        "sessions": [{"date": d} for d in sorted(set(dates))],
        "sections": [{"id": "s1", "topics": [{"id": "s1-mean"}, {"id": "s1-cov"}]},
                     {"id": "s2", "topics": [{"id": "s2-next"}, {"id": "s2-links"}]}],
        "preview_topic": "s2-next",
        "problems": [{"id": f"p{i + 1}", "level": lv, "date": d, "source": f"MML Exercise 6.{i + 1}"}
                     for i, (lv, d) in enumerate(zip(levels, dates))],
    }


def parts_for(asks):
    """요구 asks개를 (a)/(b) 두 소문항에 나눈 기본 태그. 요구가 1개면 소문항 하나."""
    split = [asks] if asks < 2 else [1, asks - 1]
    return [{"asks": a, "explain": 0} for a in split]


def tags(n, asks=2, last="읽기", chained_ids=("p1",)):
    return {"problems": [{"id": f"p{i + 1}", "asks": asks, "last_ask": last, "chained": f"p{i + 1}" in chained_ids,
                          "parts": parts_for(asks) if isinstance(asks, int) and not isinstance(asks, bool) and asks >= 1
                          else [{"asks": 1, "explain": 0}],
                          "proof": False, "derivation": False}
                         for i in range(n)], "gaps": {}}


GOOD_M = manifest([1, 1, 2, 2, 2, 2, 2, 2, 3, 3])


class TestExamBlueprint(unittest.TestCase):
    def test_midterm_stats_match_transcript_reading(self):
        s = exam_stats(BP["exams"][0])
        self.assertEqual(s["levels"], [3, 12, 5])
        self.assertEqual(s["chained"], 9)
        self.assertEqual(s["non_calc_last"], 12)
        self.assertEqual(s["lost"], 21)
        self.assertEqual(s["items"], 20)

    def test_every_count_has_level_table(self):
        for n in range(8, 13):
            self.assertEqual(sum(BP["targets"]["level_counts"][str(n)]), n)


class TestCheck(unittest.TestCase):
    def test_good_pack_passes(self):
        self.assertEqual(check(GOOD_M, tags(10), BP), [])

    def test_old_5_4_1_ratio_fails(self):
        errors = check(manifest([1] * 5 + [2] * 4 + [3]), tags(10), BP)
        self.assertTrue(any("levels" in e for e in errors), errors)

    def test_single_ask_majority_fails(self):
        errors = check(GOOD_M, tags(10, asks=1, chained_ids=()), BP)
        self.assertTrue(any("multi_ask" in e for e in errors), errors)

    def test_calc_only_endings_fail(self):
        errors = check(GOOD_M, tags(10, last="계산"), BP)
        self.assertTrue(any("non_calc_last" in e for e in errors), errors)

    def test_no_chained_card_fails(self):
        errors = check(GOOD_M, tags(10, chained_ids=()), BP)
        self.assertTrue(any("chained" in e for e in errors), errors)

    def test_date_without_level2_problem_fails(self):
        m = manifest([1, 1, 2, 2, 2, 2, 2, 2, 3, 3], ["0102", "0102"] + ["0101"] * 8)
        errors = check(m, tags(10), BP)
        self.assertTrue(any("dates" in e and "0102" in e for e in errors), errors)

    def test_session_without_any_problem_fails(self):
        m = copy.deepcopy(GOOD_M)
        m["sessions"].append({"date": "0103"})
        self.assertTrue(any("0103" in e for e in check(m, tags(10), BP)))

    def test_gap_reason_excuses_a_target(self):
        t = tags(10, chained_ids=())
        t["gaps"]["chained"] = "이번 범위 MML 예제에 이어지는 소문항으로 나눌 것이 없음"
        self.assertEqual(check(GOOD_M, t, BP), [])

    def test_empty_gap_reason_does_not_excuse(self):
        t = tags(10, chained_ids=())
        t["gaps"]["chained"] = " "
        self.assertTrue(check(GOOD_M, t, BP))

    def test_unknown_gap_key_fails(self):
        t = tags(10)
        t["gaps"]["typo"] = "이유"
        self.assertTrue(any("typo" in e for e in check(GOOD_M, t, BP)))

    def test_ids_must_match_manifest(self):
        t = tags(10)
        t["problems"].pop()
        self.assertTrue(any("p10" in e for e in check(GOOD_M, t, BP)))

    def test_unknown_last_ask_kind_fails(self):
        t = tags(10)
        t["problems"][0]["last_ask"] = "기타"
        self.assertTrue(any("last_ask" in e for e in check(GOOD_M, t, BP)))

    def test_chained_needs_two_asks(self):
        t = tags(10)
        t["problems"][0]["asks"] = 1
        self.assertTrue(any("p1" in e and "chained" in e for e in check(GOOD_M, t, BP)))

    def test_bool_is_not_an_ask_count(self):
        t = tags(10)
        t["problems"][3]["asks"] = True
        self.assertTrue(any("p4" in e and "asks" in e for e in check(GOOD_M, t, BP)))

    def test_count_outside_table_fails(self):
        errors = check(manifest([2] * 7), tags(7), BP)
        self.assertTrue(any("levels" in e for e in errors), errors)


def self_made_pack(fills="non_calc_last"):
    """10문항 중 p10만 자작. MML만 세면 계산 아닌 끝 요구가 4/10이라 non_calc_last 목표가 비어 있다."""
    m = copy.deepcopy(GOOD_M)
    m["problems"][9]["source"] = "자작 p10"
    t = tags(10, last="계산")
    for r in t["problems"][5:]:
        r["last_ask"] = "읽기"
    t["problems"][9].update(fills=fills, uses=["s1-mean", "s1-cov"])
    return m, t, {"p10": {"status": "pass"}}


class TestSelfMade(unittest.TestCase):
    def test_needed_verified_self_made_passes(self):
        m, t, sc = self_made_pack()
        self.assertEqual(check(m, t, BP, sc), [])

    def test_mml_only_pack_needs_no_self_checks(self):
        self.assertEqual(check(GOOD_M, tags(10), BP, None), [])

    def test_self_made_when_mml_already_meets_target_fails(self):
        m, t, sc = self_made_pack()
        for r in t["problems"][:4]:
            r["last_ask"] = "판정"
        self.assertTrue(any("p10" in e and "필요" in e for e in check(m, t, BP, sc)))

    def test_missing_fills_fails(self):
        m, t, sc = self_made_pack()
        del t["problems"][9]["fills"]
        self.assertTrue(any("p10.fills" in e for e in check(m, t, BP, sc)))

    def test_levels_cannot_be_filled(self):
        m, t, sc = self_made_pack(fills="levels")
        self.assertTrue(any("p10.fills" in e for e in check(m, t, BP, sc)))

    def test_fills_on_mml_problem_fails(self):
        m, t, sc = self_made_pack()
        t["problems"][0]["fills"] = "chained"
        self.assertTrue(any("p1.fills" in e for e in check(m, t, BP, sc)))

    def test_too_many_self_made_fails(self):
        m, t, sc = self_made_pack()
        for i in (7, 8):
            m["problems"][i]["source"] = f"자작 p{i + 1}"
            t["problems"][i].update(fills="non_calc_last", uses=["s1-mean"])
            sc[f"p{i + 1}"] = {"status": "pass"}
        self.assertTrue(any("자작" in e and "2" in e for e in check(m, t, BP, sc)))

    def test_source_must_match_id(self):
        m, t, sc = self_made_pack()
        m["problems"][9]["source"] = "자작 p3"
        self.assertTrue(any("p10" in e and "source" in e for e in check(m, t, BP, sc)))

    def test_missing_self_check_fails(self):
        m, t, _ = self_made_pack()
        for sc in (None, {}, {"p10": {"status": "fail"}}):
            with self.subTest(sc=sc):
                self.assertTrue(any("p10" in e and "검산" in e for e in check(m, t, BP, sc)))

    def test_uses_must_be_taught_topics(self):
        for uses in ([], ["s2-next"], ["s2-links"], ["s9-none"]):
            with self.subTest(uses=uses):
                m, t, sc = self_made_pack()
                t["problems"][9]["uses"] = uses
                self.assertTrue(any("p10.uses" in e for e in check(m, t, BP, sc)))

    def test_dates_fill_needs_level2_on_missing_date(self):
        m = manifest([1, 1, 2, 2, 2, 2, 2, 2, 3, 3], ["0102", "0102"] + ["0101"] * 7 + ["0102"])
        m["problems"][9]["source"] = "자작 p10"
        t = tags(10)
        t["problems"][9].update(fills="dates", uses=["s1-mean"])
        sc = {"p10": {"status": "pass"}}
        self.assertEqual(check(m, t, BP, sc), [])
        m["problems"][9]["date"] = "0101"
        self.assertTrue(any("p10" in e for e in check(m, t, BP, sc)))

    def test_max_self_made_target_exists(self):
        self.assertEqual(BP["targets"]["max_self_made"], 2)


def set_parts(t, pid, parts):
    r = next(r for r in t["problems"] if r["id"] == pid)
    r["parts"] = [{"asks": a, "explain": e} for a, e in parts]
    r["asks"] = sum(a for a, _ in parts)


class TestDifficultyCaps(unittest.TestCase):
    """중간고사보다 어려운 구성은 gaps로도 통과하지 못한다."""

    def test_cap_targets_exist(self):
        t = BP["targets"]
        self.assertEqual((t["max_asks_per_part"], t["max_parts_at_max_asks"], t["max_explain_per_part"],
                          t["max_derivations"], t["allow_proofs"]), (4, 2, 1, 1, False))

    def test_midterm_like_pack_passes(self):
        t = tags(10)
        set_parts(t, "p2", [(2, 0), (3, 1)])
        set_parts(t, "p3", [(4, 0), (2, 1)])
        set_parts(t, "p4", [(3, 0), (4, 1)])
        t["problems"][4]["derivation"] = True
        self.assertEqual(check(GOOD_M, t, BP), [])

    def test_five_asks_in_one_part_fails(self):
        t = tags(10)
        set_parts(t, "p2", [(2, 0), (5, 1)])
        self.assertTrue(any("p2.parts[1]" in e and "상한" in e for e in check(GOOD_M, t, BP)))

    def test_three_parts_at_four_asks_fail(self):
        t = tags(10)
        for pid in ("p2", "p3", "p4"):
            set_parts(t, pid, [(4, 0), (2, 0)])
        self.assertTrue(any("팩당 최대 2" in e for e in check(GOOD_M, t, BP)))

    def test_two_explanations_in_one_part_fail(self):
        t = tags(10)
        set_parts(t, "p2", [(2, 0), (3, 2)])
        self.assertTrue(any("p2.parts[1]" in e and "설명" in e for e in check(GOOD_M, t, BP)))

    def test_proof_fails(self):
        t = tags(10)
        t["problems"][5]["proof"] = True
        self.assertTrue(any("p6.proof" in e for e in check(GOOD_M, t, BP)))

    def test_two_derivations_fail(self):
        t = tags(10)
        t["problems"][1]["derivation"] = t["problems"][2]["derivation"] = True
        self.assertTrue(any("유도" in e and "p2" in e and "p3" in e for e in check(GOOD_M, t, BP)))

    def test_caps_cannot_be_excused_by_gaps(self):
        t = tags(10)
        t["problems"][5]["proof"] = True
        for key in ("levels", "multi_ask", "non_calc_last", "chained", "dates"):
            t["gaps"][key] = "이유"
        self.assertTrue(any("p6.proof" in e for e in check(GOOD_M, t, BP)))

    def test_parts_must_sum_to_asks(self):
        t = tags(10)
        t["problems"][1]["asks"] = 5
        self.assertTrue(any("p2.parts" in e and "합" in e for e in check(GOOD_M, t, BP)))

    def test_missing_part_tags_fail(self):
        for key in ("parts", "proof", "derivation"):
            with self.subTest(key=key):
                t = tags(10)
                del t["problems"][0][key]
                self.assertTrue(any(f"p1.{key}" in e for e in check(GOOD_M, t, BP)))


def card(ask_inner):
    return ('<article class="card" id="pN"><h3>PN. 제목</h3><div class="problem">'
            '<div class="conditions"><p>공식은 증명 없이 써도 돼요.</p></div>'
            f'<div class="ask">{ask_inner}</div></div>'
            '<details class="solution"><summary>풀이 보기</summary><p>설명해요.</p></details></article>')


TWO_PARTS = ('<ol class="lettered-subparts"><li>(a) $x$를 구해 보세요.</li>'
             '<li>(b) $y$를 구하고, 둘이 다른 이유를 한 문장으로 설명해 보세요.</li></ol>')


class TestCardLint(unittest.TestCase):
    def run_cards(self, overrides=None, t=None):
        t = t or tags(10)
        for r in t["problems"]:
            r["parts"] = [{"asks": 1, "explain": 0}, {"asks": 1, "explain": 1}]
        with tempfile.TemporaryDirectory() as d:
            for i in range(10):
                pid = f"p{i + 1}"
                html = (overrides or {}).get(pid, card(TWO_PARTS))
                if html is not None:
                    (Path(d) / f"{pid}.html").write_text(html, encoding="utf-8")
            return check(GOOD_M, t, BP, None, Path(d))

    def test_matching_cards_pass(self):
        self.assertEqual(self.run_cards(), [])

    def test_part_count_mismatch_fails(self):
        one = card("$x$를 구해 보세요.")
        self.assertTrue(any("p3" in e and "소문항" in e for e in self.run_cards({"p3": one})))

    def test_proof_wording_fails(self):
        proof = card('<ol class="lettered-subparts"><li>(a) 임의의 $\\mathbf x$에 대해 식이 성립함을 보여 보세요.</li>'
                     '<li>(b) 식을 증명하고 이유를 설명해 보세요.</li></ol>')
        errors = self.run_cards({"p4": proof})
        self.assertTrue(any("p4.parts[0]" in e and "임의의" in e for e in errors), errors)
        self.assertTrue(any("p4.parts[1]" in e and "증명" in e for e in errors), errors)

    def test_given_formula_wording_is_allowed_in_ask(self):
        ok = card('<ol class="lettered-subparts"><li>(a) 주어진 식(증명 없이 써도 돼요)으로 $x$를 구해 보세요.</li>'
                  '<li>(b) $y$를 구하고 이유를 설명해 보세요.</li></ol>')
        self.assertEqual(self.run_cards({"p5": ok}), [])

    def test_extra_explanation_fails(self):
        two = card('<ol class="lettered-subparts"><li>(a) 왜 그런지 설명해 보세요.</li>'
                   '<li>(b) 두 값을 설명하고, 차이도 설명해 보세요.</li></ol>')
        errors = self.run_cards({"p6": two})
        self.assertTrue(any("p6.parts[0]" in e and "설명" in e for e in errors), errors)
        self.assertTrue(any("p6.parts[1]" in e and "설명" in e for e in errors), errors)

    def test_explain_as_plain_verb_is_not_a_request(self):
        ok = card('<ol class="lettered-subparts"><li>(a) 데이터를 더 잘 설명하는 모델을 골라 보세요.</li>'
                  '<li>(b) 고른 이유를 한 문장으로 설명해 보세요.</li></ol>')
        self.assertEqual(self.run_cards({"p8": ok}), [])

    def test_missing_card_fails(self):
        self.assertTrue(any("p7" in e and "카드 파일 없음" in e for e in self.run_cards({"p7": None})))


if __name__ == "__main__":
    unittest.main()
