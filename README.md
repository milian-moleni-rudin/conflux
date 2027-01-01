# Conflux

A minimalist local two-player strategy game about connected clusters and permanent territory capture.

## Run
Open [index.html](index.html) in a modern browser. No build step, package manager, network connection, or third-party dependency is required.

## Rules
- The board is 35 × 35.
- Two players take turns placing one marker on any empty, uncaptured cell.
- Five or more consecutive, uncaptured markers belonging to the current player in a horizontal, vertical, or diagonal direction trigger a capture.
- The capture includes every occupied, uncaptured cell in the eight-directionally connected component containing the triggering line, regardless of which player placed each marker.
- Captured cells permanently belong to the player who triggered the capture and cannot be played again or count toward future lines.
- The prototype shows territory totals but does not enforce a victory threshold.

## Controls
- Click/tap a cell to place a marker.
- **Ångra** restores the previous move, including a capture.
- **Nytt spel** resets the board.
