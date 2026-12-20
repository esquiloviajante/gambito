import argparse
import json
import sqlite3
from pathlib import Path


THEMES = """
mate mateIn1 mateIn2 mateIn3 mateIn4 mateIn5 backRankMate smotheredMate
anastasiaMate arabianMate bodenMate doubleBishopMate dovetailMate hookMate
fork pin skewer discoveredAttack doubleCheck xRayAttack attraction deflection
interference clearance intermezzo quietMove zugzwang sacrifice hangingPiece
trappedPiece capturingDefender defensiveMove endgame pawnEndgame rookEndgame
bishopEndgame knightEndgame queenEndgame queenRookEndgame opening middlegame
advancedPawn promotion underPromotion enPassant castling kingsideAttack
queensideAttack exposedKing attackingF2F7 oneMove short long veryLong
crushing advantage equality
""".split()

PRIMARY = {
    "mateIn1", "mateIn2", "mateIn3", "fork", "pin", "skewer",
    "discoveredAttack", "backRankMate", "endgame", "opening", "middlegame",
}
RATING_BANDS = ((0, 1300), (1300, 1800), (1800, 2200), (2200, 10000))


def build_catalog(database: Path, output: Path) -> int:
    connection = sqlite3.connect(f"file:{database}?mode=ro", uri=True)
    selected = set()
    try:
        for theme in THEMES:
            limit = (1200 if theme in PRIMARY else 180) // len(RATING_BANDS)
            for low, high in RATING_BANDS:
                rows = connection.execute(
                    """
                    SELECT p.puzzle_id
                    FROM puzzle_themes AS t
                    JOIN puzzles AS p USING (puzzle_id)
                    WHERE t.theme = ? AND p.rating >= ? AND p.rating < ?
                    ORDER BY p.popularity DESC, p.nb_plays DESC, p.puzzle_id
                    LIMIT ?
                    """,
                    (theme, low, high, limit),
                )
                selected.update(row[0] for row in rows)

        rows = connection.execute(
            """
            SELECT puzzle_id, fen, moves, rating, themes
            FROM puzzles
            WHERE puzzle_id IN ({})
            ORDER BY puzzle_id
            """.format(",".join("?" for _ in selected)),
            tuple(selected),
        )
        catalog = [list(row) for row in rows]
    finally:
        connection.close()

    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(catalog, separators=(",", ":")), encoding="utf-8")
    return len(catalog)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Build Gambito's compact offline catalog from the Lichess puzzle database."
    )
    parser.add_argument("database", type=Path, help="Path to lichess_puzzles.sqlite3")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/puzzles.json"),
        help="Output JSON path (default: data/puzzles.json)",
    )
    args = parser.parse_args()
    count = build_catalog(args.database, args.output)
    print(f"Wrote {count:,} puzzles to {args.output}")


if __name__ == "__main__":
    main()
