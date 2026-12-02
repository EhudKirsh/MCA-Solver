# Multi-Criteria Analysis (MCA) Solver
The Multi-Criteria Analysis (MCA) Solver is a self-contained offline web app for computing MCA indices.
<br>Feel free to check it out here at GitHub Pages before deciding on downloading it.
<br><br>Zenodo record:
<br>[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24734885.svg)](https://doi.org/10.5281/zenodo.24734885)

# Features:
<ul>
	<li><ins>A variety of weighting and aggregating methods:</ins>
	<ul>
		<li><ins>Weighting Methods:</ins> All-Equal, Manual Assignment, AHP, Standard Deviation and Entropy.</li>
		<li><ins>Aggregating methods:</ins> WSM, WPM, PROMETHEE I & II.</li>
	</ul>
	<li><ins>Correlations:</ins> Correlate criteria and indices with Pearson's r or Spearman's ρ. The correlations are plotted in a normalised graph. The criteria correlations are presented in a square matrix.</li>
	<li><ins>± Uncertainties:</ins> Optional. Each can be manually inserted or auto-generated. They are plotted on the bar chart with the scores.</li>
	<li><ins>📈📊 Interactive SVG Charts:</ins> Both the correlation graphs and the scores and uncertainties bar chart are interactive SVGs. It's possible to focus or hover on points and bars to read their data, including when exporting these diagrams as <code>.svg</code> files.</li>
	<li><ins>Shows the working for validation:</ins> Presents a table of normalised </li>
	<li><ins>💾🔄 No 'Run' and 'Save' buttons:</ins> Auto-runs and auto-saves.</li>
	<li><ins>Synced input fields:</ins> Changing the name of any criterion or case study automatically updates it everywhere in the app. Updating a numerator or denominator in an AHP matrix syncs its mirrored number on the other side of the diagonal.</li>
	<li><ins>📁 Import & Export data:</ins> The user inputs and the generated outputs by the MCA Solver can be exported and imported as <code>.tsv</code>, <code>.csv</code> and <code>.json</code>. TSV is recommended for compact spreadsheet-compatible files. CSV offers wider compatibility, but can add a bit of byte size over TSV when using commas which will require quotation marks escape characters. JSON is heavier than both TSV and CSV in byte size, but it is the format of localStorage which is useful for creating demos.</li>
	<li><ins>Demos:</ins> Features a dropdown list of examples of MCA indices from the literature, including the tables, graphs and bar charts shown below.</li>
</ul>

# Highlight screenshots from the MCA Solver:

## AHP
<img src="images/AHP.png" width='95%' alt='- This is an alt text for a missing AHP.png -'>

## PROMETHEE
<img src="images/PROMETHEE.png" alt='- This is an alt text for a missing PROMETHEE.png -'>

## Criteria Correlations Matrix
<img src="images/Criteria Correlations Matrix.png" alt='- This is an alt text for a missing Criteria Correlations Matrix.png -'>

## Criteria & Indices Correlation Graphs
<img src="images/0.24 r correlation graph of water quality.svg"  width="75%" alt='- This is an alt text for a missing "0.24 r correlation graph of water quality.svg" -'>

---

<img src="images/-0.74 r correlation graph of affordability-water stress.svg"  width="75%" alt='- This is an alt text for a missing "-0.74 r correlation graph of affordability-water stress.svg" -'>

---

<img src="images/2026 Water Supply Vulnerabilities Index (WSVI) - Comparison Index Graph.svg"  width="75%" alt='- This is an alt text for a missing "2026 Water Supply Vulnerabilities Index (WSVI) - Comparison Index Graph.svg" -'>

The sign of the gradient of the best-fit line on the normalised correlations graph for moderate and high correlations is the same as the sign of the Pearson's r or Spearman's ρ correlation when either both or neither of the criteria reward higher statistics numbers. The sign is the opposite when only one. E.g. Water Stress prefers lower values and Affordability prefers higher values, and their raw statistics have a high negative correlation of r = -0.74 (they both measure drought), so their normalised best fit line has a positive gradient.


## Bar chart of scores, uncertainties and comparing indices
<img src="images/2026 Water Supply Vulnerabilities Index (WSVI) - Bar Chart.svg"  width="95%" alt='- This is an alt text for a missing "2026 Water Supply Vulnerabilities Index (WSVI) - Bar Chart.svg" -'>


# Documentation

## MCA Flowchart
The MCA Flowchart below sheds light on a new perspective to better understand the relationship between inputs, methods, and outputs in MCA. Arrows represent dependence on inputs.  Arrows originate from inputs, point at outputs, and go through a method if applicable. The blue arrows originate in variables that the given methods always input, whereas a red arrow originates in variables that are optional and method-dependent for a certain type of method.


<div align="center"><img src="images/MCA-Flowchart.svg"  width="85%" alt='- This is an alt text for a missing MCA-Flowchart.svg -'></div>
<br><br>
The combination of MCA scores, ranks and user inputs are together known as an index. For example, a quality of life index.
<br><br>
The MCA Solver follows the MCA Flowchart to show that criteria correlations can be automatically calculated from the specifications/statistics, criteria and case studies, even before the weighting and aggregating methods and weights are decided upon. The user does not need to input any additional inputs for the criteria correlations to be calculated, only inputs that they already need to calculate the scores and ranks.
<br><br>
A major reason to calculate correlations is to check whether several criteria might be effectively measuring the same or related vulnerabilities. Although correlation does not establish causation or duplication, strong correlations should be investigated for possible cause-and-effect relations. There can be several reasons why criteria highly correlate with one another, such as one influencing the other, both being influenced by other factors or merely by chance, especially when there are many criteria and only a few case studies. If two or more criteria are genuinely duplicate measures of the same underlying factor, retaining all of them may unintentionally give that factor an excessive influence, particularly under the all-equal weighting method. In such cases, removing or combining duplicate criteria can simplify the index and reduce double or triple counting. It’s best to keep the criterion with the most widely accessible, recent and reliable data. However, criteria should not be removed merely as a result of strongly correlating with each other in the current dataset, because their correlations can weaken over time, so including their data can be statistically significant.
<br><br>
Although the MCA Solver is not the first to calculate a criteria correlations matrix in MCA, it attempts to standardize a key practice in MCA, which is that correlations should always be calculated. This is because they are potentially useful and effortless to calculate automatically without the user needing to enter any additional inputs. Correlations should be computed automatically as soon as the prerequisite inputs are entered, even before feeding all the other inputs required for the scores, to allow users to better understand the criteria, identify potential redundancies and add, remove and edit criteria and case studies before putting in the effort to select the weighting and aggregating methods and functions.
<br><br>
The MCA Flowchart writes “Weighting method” rather than “function” because some weighting methods, namely assigning an equal weight to all criteria and manually assigning weights, do not have algorithms or equations.
<br><br>
Any criterion can be its own nested index, also referred to as a sub-index. Such a criterion has the same list of case studies as the main index, but its own list of sub-criteria, weights, and even weighting and aggregating methods, to yield a score which acts as the specification or statistic for that criterion for each case study in the main index.
<br><br>
Different criteria can be measured in different units. To put together the criteria scores with different units into the same index, there needs to be an algorithm that standardizes all the units into the same single unit. This algorithm step in MCA is called ‘Normalisation’.
<br><br>
For weights, they are each divided by their sum, so that the new total of the normalised weights is equal to exactly one. Weights technically do not need to be normalised because they are always in the same unit as each other, but it makes the scores more convenient and often in the range of 0 to 1 or 0% to 100%. As for normalising specifications/statistics, although they can often be normalised into common units, it is typically simpler to convert them to be unitless and in the range of 0 to 1 or 0% to 100%. This is the commonality of normalising weights and specifications/statistics: they may share the same range. With specifications/statistics, several criteria are already natively measured in the units of percentages or are from other sub-indices; hence, they are already normalised in this range to begin with.
<br><br>
The weighting methods that the MCA Solver features to determine the weights include All-Equal weights, Manual Assignment,  Analytical Hierarchy Process (AHP), Sample Standard Deviation and “Entropy”. The All-Equal weights method is the simplest, as it values all criteria equally. It is a good default for getting started with MCA, becoming familiar with it, achieving some results, and establishing a baseline that other weighting methods can be compared to. In the Manual Assignment weighting method, the user assigns a single number for each criterion. Theoretically, this can be any positive number, including both integers and decimals. Assigning zero to any criterion effectively turns it off and does not take it into account mathematically at all, no matter what its specifications/statistics are, as if this criterion were not there at all. This is the most common weighting method as a result of its versatility and simplicity. However, a user must be experienced in a topic in order to assign weights manually, and those assignments need to be justified with comments wherever the resultant index is presented. Standard deviation and “Entropy” are weighting methods that input the specifications/statistics in order to output weights. This is symbolised by the optional red arrow in the MCA Flowchart.
<br><br>
As for aggregating functions in MCA, these input the weights of criteria and the specifications or statistics of case studies and criteria and output a single array of scores for the case studies. A major difference between specifications/statistics and scores is that while the former have meaning outside of MCA indices, the latter are only meaningful inside MCA indices. The aggregating functions that the MCA Solver supports are the Weighted Sum Model (WSM), the Weighted Product Model (WPM) and Preference Ranking Organisation METHod for Enrichment of Evaluations (PROMETHEE) I and II.
<br><br>
WSM is the simplest and a very common aggregating function used in the MCA literature. Its equation is identical to the Sum Product function in statistics. By that logic, the equation of WPM can be named ‘Product Power’ to have a fitting equivalent name in Statistics.

## Uncertainties
WSM uncertainty equation:<br><br>
<img src="images/WSM uncertainty.png" width="40%" alt='- This is an alt text for a missing "WSM uncertainty.png" -'>

WPM uncertainty equation:<br><br>
<img src="images/WPM uncertainty.png" width="45%" alt='- This is an alt text for a missing "WPM uncertainty.png" -'>

ΔW is zero because weights aren't determined with real-world measurement tools like the statistics S. Uncertainties are caused by inaccuracies in real-world measurement tools. Therefore, the parts of the uncertainty equations that are multiplied by ΔW are cancelled out.

<ins>Uncertainty verification calculation example - Amsterdam in the 2026 Water Supply Vulnerabilities Index (WSVI), but switching to the WPM:</ins>
<br>`0.56*((0.07*0.83/0.87)**2+(0.21*0/0.25)**2+(0.21*0/1)**2+(0.07*0.02/0.61)**2+(0.14*0.16/0.18)**2+(0.21*0/1)**2+(0.07*0/1)**2)**0.5` = 0.08
