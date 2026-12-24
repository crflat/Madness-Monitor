CREATE TABLE kenpom_snapshots (
  season_id INTEGER NOT NULL REFERENCES seasons(season_id),
  team_id INTEGER NOT NULL REFERENCES teams(team_id),
  as_of TEXT NOT NULL,
  o_rank INTEGER CHECK (o_rank > 0),
  d_rank INTEGER CHECK (d_rank > 0),
  PRIMARY KEY (season_id, team_id, as_of)
) STRICT;