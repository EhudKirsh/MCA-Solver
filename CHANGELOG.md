# v1.0.1
### Fixes: 
- Cells in the NormalisedTable were empty when some demos were selected.
- The Backspace ⌫ and Delete keys didn't work on the CriteriaNum and AlternativesNum inputs.
- Updated the WPM uncertainty example in the documentation with updated data of the WSVI.
- Replaced `let` with `const` in places that were clearly meant for `const`.
- Grammatical mistakes.

### Added:
- 🔗 URL to the GitHub repo: "Source: https://github.com/EhudKirsh/MCA-Solver".
- '🡓 Download this app' button.
- CHANGELOG.md
- Dynamic text on the Criteria Correlations Normalised Graph to let users know that they need to focus on a cell in the matrix above to plot its correlation.

### Other:
- Moved the documentation entirely to the README.md and out of the HTML.
- Tried `.zenodo.json` again without any funding information to check if Zenodo manages to archive this v1.0.1 release now, after it failed in v1.0.0.

# v1.0.0
- Created the MCA-Solver repository.
- Uploaded the source files of the MCA Solver.
- Minified the source files into a file called `index.html` which was deployed as GitHub Pages,
and a byte-identical file called `MCA-Solver-v1.0.0.html` as a release file.
