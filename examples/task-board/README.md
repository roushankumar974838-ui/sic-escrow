# SIC task board

Serve this folder with python -m http.server 8000 and visit http://localhost:8000/.
For GitHub Pages, publish the branch root and open /examples/task-board/ under the repository site.
No build, wallet, key or tracking. MIT under the repository license.

Refresh reads one block at a time, in batches of up to 20 tasks, newest first.
The amount is remaining escrow, not original compensation. Times are relative to the last render.
Use RPC settings to change the primary endpoint for this page session.
BaseScan links open the contract reader. Enter the displayed id in getTask.

## Live smoke check

Run node check.mjs with Node 22 or later. On 2026-12-12 the Base public endpoint
at block 69544722 and PublicNode at 69544727 both returned tasks 1–4 as
Accepted with zero remaining escrow. In the UI choose Accepted, then Open,
then All. Try an invalid primary URL and confirm the source switches to PublicNode.
