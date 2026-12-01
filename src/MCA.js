'use strict'
// To Do Drag rows and cols, delete individual rows and cols, insert a row or a col in a specific index and update the calculations and localStorage instantly.

console.time('Upload')
let RankingFrame=0,ScoreScale=1
location.protocol!='file:'&&document.querySelectorAll('.🡓').forEach(Element=>Element.hidden=false)

// Statistics functions:
	// The inputs X and Y of the below functions are arrays of x and y values
	const PearsonCorrelation=(X,Y)=>{// Coefficient 'r': 1 ≥ r ≥ -1
		const n=X.length
		if(n<2)return-Infinity // to prevent error in the console when used in some apps that may not accept NaN
		let Σx=0,Σy=0,Σx2=0,Σy2=0,Σxy=0
		for(let i=-1;++i<n;){
			const x=X[i],y=Y[i]
			Σx+=x;Σy+=y;Σx2+=x*x;Σy2+=y*y;Σxy+=x*y
		}
		return(n*Σxy-Σx*Σy)/((n*Σx2-Σx*Σx)*(n*Σy2-Σy*Σy))**0.5
	}/* e.g. PearsonCorrelation([1,6,4,3,4],[9,5,9,7,2]) //➜ -0.52

		PearsonCorrelation([3.63,3.02,3.82,3.42,3.59,2.87,3.03,3.46,3.36,3.30],[53.1,49.7,48.4,54.2,54.9,43.7,47.2,45.2,54.4,50.4]) //➜ 0.47
		source: https://www.scribbr.com/statistics/pearson-correlation-coefficient
	*/

	,Rank=A=>{const S=A.slice().sort((a,b)=>a>b?-1:1);return A.map(v=>S.indexOf(v)+1)}
	// rank values, with the biggest being #1 , e.g. Rank([5,62,5,0,4,-3.4,5,62]) //➜ [3,1,3,7,6,8,3,1] , Rank(['a','c','b']) //➜ [3,1,2]

	,FractionRank=A=>{// Adds (#occurrences-1)/2 for each tied rank
		const L=A.length,C=new Map();let R=Rank(A)//new Float32Array(Rank(A))
		for(let i=-1;++i<L;){const r=R[i];C.has(r)||C.set(r,0);C.set(r,C.get(r)+1)}
		for(let i=-1;++i<L;)R[i]+=(C.get(R[i])-1)/2
		return R
	}// e.g. FractionRank([5,62,5,0,4,-3.4,5,62]) //➜ [4,1.5,4,7,6,8,4,1.5]

	,SpearmanCorrelation=(A1,A2)=>PearsonCorrelation(FractionRank(A1),FractionRank(A2)) // Coefficient 'ρ': 1 ≥ ρ ≥ -1
	/* e.g. SpearmanCorrelation([12,15,17,18,20,21,22,26],[14,25,20,35,45,30,60,95]) //➜ 0.9. Source: https://numiqo.com/tutorial/spearman-correlation.
		SpearmanCorrelation([56,75,45,71,62,64,58,80,76,61],[66,70,40,60,65,56,59,77,67,63]) //➜ 0.67.
			Source: https://statistics.laerd.com/statistical-guides/spearmans-rank-order-correlation-statistical-guide-2.php
	*/

	,VAR_S=X=>{
		const n=X.length;let Σx=0,Σx2=0
		for(let i=-1;++i<n;){const x=X[i];Σx+=x;Σx2+=x*x}
		return (Σx2-Σx*Σx/n)/(n-1)
	}// e.g. VAR_S([9,2,5,4,12,7]) //➜ 13.1 , source: https://www.ztable.net/sample-population-standard-deviation
	,STDEV_S=X=>Number(Math.sqrt(VAR_S(X)).toFixed(3))// e.g. STDEV_S([9,2,5,4,12,7]) //➜ 3.619

	,BestFitLineOLS=(X,Y)=>{// Ordinary Least Squares Regression Method: inputs are arrays of x & y coordinates which must be of equal lengths.
		const n=X.length;let Σy=0,Σx=0,Σxy=0,Σx2=0    

		for(let i=-1;++i<n;){
			const x=X[i],y=Y[i]
			Σx+=x;Σy+=y;Σxy+=x*y;Σx2+=x*x
		}
		const m=(n*Σxy-Σx*Σy)/(n*Σx2-Σx*Σx)
		return[m,(Σy-m*Σx)/n]
		// Outputs [m,c] (m = gradient slope & c = y-intercept, of y = m⋅x + c)
	}// e.g. BestFitLineOLS([1,2,3,4,5],[2,5,3,8,7]) //➜ [1.3,1.1] from https://www.cuemath.com/data/least-squares

	/* Note: several statistics functions can be calculated through two paths:
		Calculating the mean average, or not. 
		To calculate the mean average requires calculating the sum total. 
		This requires an additional for or while loop which is more computationally expensive.
		Hence, these methods are programmed here to skip this step and only use a single for/while loop.
		These methods which are shown above include: Covariance, Variance, PearsonCorrelation & BestFitLineOLS
	*/

	,Sum=A=>{let L=A.length,Σ=0;do{Σ+=A[--L]}while(L>0);return Σ} // Sum total of array A, e.g. Sum([3,4,4,5,12]) //➜ 28

// Elements IDs:
	,Demos=gEBID('Demos'),WeightsTable=gEBID('Weights-Table'),StatsTable=gEBID('StatsTable')
	,ScoresCorrelationsTable=gEBID('Scores Correlations Table')
	,WeightingMethodSelector=gEBID('Weighting Method Selector')
	,WeightingExplanation=gEBID('Weighting Explanation')
	,RankingMethodSelector=gEBID('Ranking-Method-Selector')
	,ScoresNormalisationBox=gEBID('ScoresNormalisationBox')
	,RanksTable=gEBID('RanksTable'),NormalisedTable=gEBID('NormalisedTable')
	,ComparisonIndexTable=gEBID('ComparisonIndexTable')
	,ComparisonIndexBox=gEBID('ComparisonIndexBox')
	,ComparisonIndexTitle=gEBID('ComparisonIndexTitle')
	,UncertaintiesBox=gEBID('UncertaintiesBox'),CriteriaSlider=gEBID('CriteriaSlider')
	,AlternativesSlider=gEBID('AlternativesSlider'),BarChart=gEBID('Bar-Chart')
	,BarChartContents=gEBID('BarChartContents')
	,BarChartXAxis=gEBID('BarChartXAxis'),BarChartYAxis=gEBID('BarChartYAxis')
	,BarChartFullScreenButton=gEBID('BarChartFullScreenButton')
	,CorrelationSVG=gEBID('CorrelationSVG'),ExportSVGGraphButton=gEBID('Export-SVG-Graph-Button')
	// ,ExportCorrelationPNGButton=gEBID('Export-PNG-Graph-Button')
	,CorrelationFullScreenButton=gEBID('CorrelationFullScreenButton')
	,CorrelationSVGContents=gEBID('CorrelationSVGContents')
	,CorrelationXAxisLabel=gEBID('CorrelationXAxisLabel'),CorrelationYAxisLabel=gEBID('CorrelationYAxisLabel')
	,CorrelationHoverLabel=gEBID('CorrelationHoverLabel'),CorrelationBestFitLabel=gEBID('CorrelationBestFitLabel') 			
	,CorrelationXGuide=gEBID('CorrelationXGuide'),CorrelationYGuide=gEBID('CorrelationYGuide')
	,CorrelationXValue=gEBID('CorrelationXValue'),CorrelationYValue=gEBID('CorrelationYValue')
	,GraphPercentagesBox=gEBID('GraphPercentagesBox'),BarChartSortBox=gEBID('BarChartSortBox')
	,CorrelationFunctionCheckbox=gEBID('Correlation-function-checkbox')
	,LowModerateBoundary=gEBID('Low-Moderate-Boundary'),ModerateHighBoundary=gEBID('Moderate-High-Boundary')
	,RestCorrelationBoundaries=gEBID('Reset-Correlation-Boundaries')
	
// Delete <button> functions():
	,DeleteValues=Inputs=>Inputs.forEach(Input=>Input.value='')
	,DeleteTextContents=Spans=>Spans.forEach(Span=>Span.textContent='')
	,TextContents0=Spans=>Spans.forEach(Span=>Span.textContent=0)
	,Delete1stAndLastChildren=Cells=>Cells.forEach(td=>{
		// Clear only the output nodes that currently exist.
		td.firstChild&&(td.firstChild.textContent='')
		td.lastChild&&td.lastChild!=td.firstChild&&(td.lastChild.textContent=0)
	})

// Inputs functions():
	,SVGElement=(Type,Attributes,Text)=>{
		const Element=CreateNS('http://www.w3.org/2000/svg',Type)
		Object.entries(Attributes).forEach(Entry=>Element.setAttribute(Entry[0],Entry[1]))
		Text==undefined||(Element.textContent=Text)
		return Element
	}
	,CriterionColour=(Criterion,Criteria)=>`hsl(${270+Criterion*300/Math.max(Criteria-1,1)},70%,75%)`
	,MakeBarChartInteractive=(Element,HoverLabel)=>{
		Element.tabIndex=0
		Element.dataset.hoverLabel=HoverLabel??''
		Element.addEventListener('pointerenter',()=>{
			BarChart.querySelector('.HoverLabel').textContent=Element.dataset.hoverLabel
		},{passive:1})
		Element.addEventListener('pointerleave',()=>{
			const Focused=BarChart.contains(doc.activeElement)?doc.activeElement:undefined
			BarChart.querySelector('.HoverLabel').textContent=Focused?.dataset.hoverLabel??''
		},{passive:1})
		Element.addEventListener('focus',()=>{
			BarChart.querySelector('.HoverLabel').textContent=Element.dataset.hoverLabel
		},{passive:1})
		Element.addEventListener('blur',()=>{
			BarChart.querySelector('.HoverLabel').textContent=''
		},{passive:1})
		Element.addEventListener('pointerdown',ev=>{
			ev.preventDefault()
			Element.focus()
		})
		return Element
	}
	// Remove a trailing parenthesised unit or scale from normalised graph axis labels.
	,NormalisedAxisName=Name=>Name.replace(/\s*\([^()]*\)\s*$/,'').trim().replace(/\s+\(/g,'\u00A0(')
	,ClearCorrelationPoint=()=>{
		CorrelationHoverLabel.textContent=''
		CorrelationXGuide.style.visibility=CorrelationYGuide.style.visibility='hidden'
		CorrelationXValue.style.visibility=CorrelationYValue.style.visibility='hidden'
	}
	,ClearCorrelationSVG=()=>{
		CorrelationSVGContents.replaceChildren()
		CorrelationXAxisLabel.textContent=''
		CorrelationYAxisLabel.textContent=''
		CorrelationBestFitLabel.style.fill='black'
		CorrelationBestFitLabel.replaceChildren(
			SVGElement('tspan',{x:260},'Focus on a cell in the above Criteria Correlations Matrix')
			,SVGElement('tspan',{x:260,dy:16},'to see its correlation plot')
		)
		ClearCorrelationPoint()	}
	,PlotCorrelationSVG=Cell=>{
		if(!Cell?.dataset.x||!Cell?.dataset.y)return ClearCorrelationSVG()
		const XCriterion=Number(Cell.dataset.x),YCriterion=Number(Cell.dataset.y)
		,Rows=NormalisedTable.tBodies[0].rows
		,RawRows=StatsTable.tBodies[0].rows
		,Points=[]
		for(let Alternative=0;Alternative<Rows.length;++Alternative){
			const XText=Rows[Alternative].cells[XCriterion].firstChild.textContent
			,YText=Rows[Alternative].cells[YCriterion].firstChild.textContent
			,RawXInput=RawRows[Alternative].cells[XCriterion].firstChild
			,RawYInput=RawRows[Alternative].cells[YCriterion].firstChild
			if(XText!=''&&YText!=''&&RawXInput.value!=''&&RawYInput.value!=''){
				const X=Number(XText),Y=Number(YText)
				,RawX=Number(RawXInput.value),RawY=Number(RawYInput.value)
				Number.isFinite(X)&&Number.isFinite(Y)&&Points.push({
					X,Y,RawX,RawY
					,Name:RawRows[Alternative].cells[0].firstChild.value||`Alternative ${Alternative+1}`
				})
			}
		}
		CorrelationSVGContents.replaceChildren()
		CorrelationBestFitLabel.style.fill='black'
		CorrelationBestFitLabel.replaceChildren(
			SVGElement('tspan',{x:260},'Focus on a cell in the above Criteria Correlations Matrix')
			,SVGElement('tspan',{x:260,dy:16},'to see its correlation plot')
		)
		ClearCorrelationPoint()
		if(!Points.length){
			CorrelationXAxisLabel.textContent=''
			CorrelationYAxisLabel.textContent=''
			return
		}
		// Makes sure that the best fit line and dots are within the graph.
		const Left=45,Right=25,Top=45,Bottom=45,Width=500,Height=500
		,XValues=Points.map(Point=>Point.X),YValues=Points.map(Point=>Point.Y)
		,RawXValues=Points.map(Point=>Point.RawX),RawYValues=Points.map(Point=>Point.RawY)
		,XMinimum=0,XMaximum=1,YMinimum=0,YMaximum=1
		,ScaleX=Value=>Left+Value*(Width-Left-Right)
		,ScaleY=Value=>Height-Bottom-Value*(Height-Top-Bottom)
		,XName=NormalisedAxisName(StatsTable.rows[0].cells[XCriterion].firstChild.value)||`Criterion ${XCriterion}`
		,YName=NormalisedAxisName(StatsTable.rows[0].cells[YCriterion].firstChild.value)||`Criterion ${YCriterion}`
		// Match the matrix coefficient while retaining normalised graph coordinates.
		,Correlation=(CorrelationFunctionCheckbox.checked?SpearmanCorrelation:PearsonCorrelation)(RawXValues,RawYValues)
		,Magnitude=Math.abs(Correlation)
		,LineColour=Magnitude<Number(LowModerateBoundary.value) ?'green':Magnitude<Number(ModerateHighBoundary.value)?'blue':'red'
		let FocusedPoint,HoveredPoint
		CorrelationXAxisLabel.textContent=XName;CorrelationYAxisLabel.textContent=YName
		if(XMinimum!=XMaximum){
			const BestFit=XCriterion==YCriterion?[1,0]:BestFitLineOLS(XValues,YValues)

			if(BestFit.every(Number.isFinite)){
				const LinePoints=[
					[XMinimum,BestFit[0]*XMinimum+BestFit[1]]
					,[XMaximum,BestFit[0]*XMaximum+BestFit[1]]
				]

				if(BestFit[0]!=0){
					LinePoints.push(
						[(YMinimum-BestFit[1])/BestFit[0],YMinimum]
						,[(YMaximum-BestFit[1])/BestFit[0],YMaximum]
					)
				}

				const VisibleLinePoints=LinePoints.filter((Point,Index,Points)=>
					Point[0]>=XMinimum
					&&Point[0]<=XMaximum
					&&Point[1]>=YMinimum
					&&Point[1]<=YMaximum
					&&Points.findIndex(OtherPoint=>
						Math.abs(OtherPoint[0]-Point[0])<1e-9
						&&Math.abs(OtherPoint[1]-Point[1])<1e-9
					)==Index
				)

				if(VisibleLinePoints.length>=2)
					CorrelationSVGContents.append(
						SVGElement('line',{
							x1:ScaleX(VisibleLinePoints[0][0])
							,y1:ScaleY(VisibleLinePoints[0][1])
							,x2:ScaleX(VisibleLinePoints[1][0])
							,y2:ScaleY(VisibleLinePoints[1][1])
							,class:'BestFitLine',stroke:LineColour
						})
					)

				CorrelationBestFitLabel.style.fill=LineColour
				// Keep the correlation and regression equation with the exported graph.
				CorrelationBestFitLabel.textContent=`${CorrelationFunctionCheckbox.checked?"Spearman's ρ":"Pearson's r"}: ${Number(Correlation).toFixed(2)} | Best fit line: y = ${BestFit[0].toFixed(2)}x ${BestFit[1]<0?'-':'+'} ${Math.abs(BestFit[1]).toFixed(2)}`
			}
		}
		const ShowPoint=Point=>{
			if(!Point)return ClearCorrelationPoint()
			const X=ScaleX(Point.X),Y=ScaleY(Point.Y)
			CorrelationHoverLabel.textContent=Point.Name
			CorrelationXGuide.setAttribute('x1',X)
			CorrelationXGuide.setAttribute('y1',Y)
			CorrelationXGuide.setAttribute('x2',X)
			CorrelationXGuide.setAttribute('y2',Height-Bottom)
			CorrelationYGuide.setAttribute('x1',Left)
			CorrelationYGuide.setAttribute('y1',Y)
			CorrelationYGuide.setAttribute('x2',X)
			CorrelationYGuide.setAttribute('y2',Y)
			CorrelationXValue.setAttribute('x',X)
			CorrelationXValue.textContent=`${Point.X} (${Point.RawX})`
			CorrelationYValue.setAttribute('y',Y-5)
			CorrelationYValue.textContent=`${Point.Y} (${Point.RawY})`
			CorrelationXGuide.style.visibility=CorrelationYGuide.style.visibility='visible'
			CorrelationXValue.style.visibility=CorrelationYValue.style.visibility='visible'
		}
		,ClearSelectedPoint=()=>
			CorrelationSVGContents.querySelectorAll('.SelectedPointDetail').forEach(Element=>Element.remove())
		,ShowSelectedPoint=Point=>{
			ClearSelectedPoint()

			const X=ScaleX(Point.X),Y=ScaleY(Point.Y)
				,XGuide=CorrelationXGuide.cloneNode()
				,YGuide=CorrelationYGuide.cloneNode()
				,XValue=CorrelationXValue.cloneNode()
				,YValue=CorrelationYValue.cloneNode()

			;[XGuide,YGuide,XValue,YValue].forEach(Element=>{
				Element.removeAttribute('id')
				Element.classList.add('SelectedPointDetail')
				Element.style.visibility='visible'
			})

			XGuide.setAttribute('x1',X)
			XGuide.setAttribute('y1',Y)
			XGuide.setAttribute('x2',X)
			XGuide.setAttribute('y2',Height-Bottom)
			YGuide.setAttribute('x1',Left)
			YGuide.setAttribute('y1',Y)
			YGuide.setAttribute('x2',X)
			YGuide.setAttribute('y2',Y)
			XValue.setAttribute('x',X)
			XValue.textContent=`${Point.X} (${Point.RawX})`
			YValue.setAttribute('y',Y-5)
			YValue.textContent=`${Point.Y} (${Point.RawY})`

			// Keep selected guides and values behind every correlation point.
			CorrelationSVGContents.querySelector('circle').before(XGuide,YGuide,XValue,YValue)
		}
		Points.forEach(Point=>{
			const Circle=SVGElement('circle',{
				cx:ScaleX(Point.X),cy:ScaleY(Point.Y),r:5,tabindex:0,focusable:'true'
				,'data-name':Point.Name
				,'data-x-value':Point.X
				,'data-y-value':Point.Y
				,'data-raw-x':Point.RawX
				,'data-raw-y':Point.RawY
			})
			Circle.addEventListener('pointerenter',()=>{
				HoveredPoint=Point
				ShowPoint(Point)
			},{passive:1})
			Circle.addEventListener('pointerleave',()=>{
				HoveredPoint=undefined
				ClearCorrelationPoint()
			},{passive:1})
			Circle.addEventListener('focus',()=>{
				FocusedPoint=Point
				ShowSelectedPoint(Point)
				HoveredPoint||ClearCorrelationPoint()
			},{passive:1})
			Circle.addEventListener('blur',()=>{
				if(Circle.classList.contains('PointFocus'))return
				FocusedPoint=undefined
				HoveredPoint||ClearCorrelationPoint()
			},{passive:1})
			Circle.addEventListener('pointerdown',ev=>{
				ev.preventDefault()
				CorrelationSVGContents.querySelector('.PointFocus')?.classList.remove('PointFocus')
				Circle.classList.add('PointFocus')
				Circle.focus()
				FocusedPoint=Point
				ShowPoint(Point)
			})
			CorrelationSVGContents.append(Circle)
		})
	},MeasureText=(Text,FontSize=12)=>{
		const Context=Create('canvas').getContext('2d')
		Context.font=`${FontSize}px Arial`
		return Context.measureText(Text).width
	}
	,PlotSVG=ExportWidth=>{
		const Alternatives=RanksTable.tBodies[0].rows.length
		,Criteria=WeightsTable.tHead.rows[0].cells.length-1
		,RankingMethod=RankingMethodSelector.value
		// STD_EV and Entropy derive weights from scores, so their score uncertainties are not displayed.
		,Uncertainties=UncertaintiesBox.checked
			&&!RankingMethod.startsWith('P')
			&&!['STD_EV','Entropy'].includes(WeightingMethodSelector.value)
		,Weights=Arr.from(WeightsTable.tFoot.rows[1].cells).slice(1).map(Cell=>Numb(Cell.textContent))
		,NormalisedRows=NormalisedTable.tBodies[0].rows
		,RankRows=RanksTable.tBodies[0].rows
		,Names=Arr.from(StatsTable.tBodies[0].rows).map((Row,Alternative)=>Row.cells[0].firstChild.value||`Alternative ${Alternative+1}`)
		,CriterionNames=Arr.from(NormalisedTable.rows[0].cells).slice(1).map((Cell,Criterion)=>Cell.firstChild.value||`Criterion ${Criterion+1}`)
		,RawScores=Arr.from(RankRows).map(Row=>Numb(Row.cells[3].firstChild.dataset.value??Row.cells[3].firstChild.textContent))

		,RawUncertaintyValues=Arr.from(RankRows).map(Row=>Uncertainties?Numb(Row.cells[3].lastChild.textContent):0)
		,ComparisonValues=Arr.from(ComparisonIndexTable.tBodies[0].rows).map(Row=>{
			const Value=Row.cells[1].textContent.trim()
			return Value==''?undefined:Number(Value)
		})
		,ShowComparison=ComparisonIndexBox.checked&&ComparisonValues.some(Number.isFinite)
		// A comparison requires both indices to use the same 0-100 bar-chart scale.
		,ChartNormalised=ScoresNormalisationBox.checked||ShowComparison
		,MaximumScore=Math.max(...RawScores)
		,ChartScoreScale=ShowComparison&&!ScoresNormalisationBox.checked&&MaximumScore>0
			?100/MaximumScore
			:1
		,Scores=RawScores.map(Score=>Score*ChartScoreScale)
		,UncertaintyValues=RawUncertaintyValues.map(Uncertainty=>Uncertainty*ChartScoreScale)
		,Percentages=GraphPercentagesBox.checked&&!ChartNormalised
		,FormatValue=Value=>ChartNormalised
			?Math.round(Value)
			:Percentages?`${Math.round(Value*100)}%`:Number(Value).toFixed(2)
		// Set the graph order without changing RanksTable.
		,Order=Array.from({length:Alternatives},(_,Alternative)=>Alternative)
		// Increase the exported figure's text and row spacing without enlarging the app graph.
		,FontSize=ExportWidth?20:12
		,Width=ExportWidth??Math.min(1100,doc.documentElement.clientWidth-32)
		,Right=Uncertainties
			?(ExportWidth?115:105)
			:(ExportWidth?55:45)
		,RowHeight=ExportWidth?54:ShowComparison?38:28
		,AlternativeLabelX=(Names.length?Math.max(...Names.map(Name=>MeasureText(Name,FontSize))):0)+5
		,Left=AlternativeLabelX+10
		,LegendLayout=(()=>{

			const Positions=[]
			let X=10,Y=20 // top-left margin of the criteria in the top row in the <svg> graph when using the WSM ranking method.
			for(let Criterion=0;Criterion<Criteria;++Criterion){
				const ItemWidth=MeasureText(CriterionNames[Criterion],FontSize)+FontSize+30
				if(X>10&&X+ItemWidth>Width-Right){
					X=10 // left margin of the criteria in the subsequent rows in the <svg> graph when using the WSM ranking method.
					Y+=ExportWidth?34:22
				}
				Positions[Criterion]=[X,Y]
				X+=ItemWidth
			}
			let ComparisonPosition
			if(ShowComparison){
				const ItemWidth=MeasureText(ComparisonIndexTitle.value||'Comparison Index',FontSize)+FontSize+30
				X+=20
				if(X+ItemWidth>Width-Right){
					X=10
					Y+=ExportWidth?34:22
				}
				ComparisonPosition=[X,Y]
			}
			return {Positions,Bottom:Y,ComparisonPosition}
		})()
		,Top=RankingMethod=='WSM'?LegendLayout.Bottom+42:30
		,Height=Top+Alternatives*RowHeight+27 // The added constant here controls the gap between the lower bar in the bar chart and the horizontal axis.
		,LowerBounds=Scores.map((Score,Alternative)=>
			Score-(Number.isFinite(UncertaintyValues[Alternative])?UncertaintyValues[Alternative]:0)
		)
		,UpperBounds=Scores.map((Score,Alternative)=>
			Score+(Number.isFinite(UncertaintyValues[Alternative])?UncertaintyValues[Alternative]:0)
		)
		// WSM and WPM use an absolute 0-1 scale unless normalised to 100.
		,Minimum=['WSM','WPM'].includes(RankingMethod)
			?0
			:Math.floor(Math.min(0,...LowerBounds)*10)/10-.1
		,Maximum=ChartNormalised
			?100
			:['WSM','WPM'].includes(RankingMethod)
				?1
				:Math.ceil(Math.max(0,...UpperBounds)*10)/10+.1
		,Range=Maximum-Minimum||1
		,TickCount=['WSM','WPM'].includes(RankingMethod)||ChartNormalised
			?10
			:Math.round(Range*10)

		// Start the bars immediately after the vertical axis.
		,BarStart=Left+0.45 // manually adjusted to fit the thickness of the vertical axis.
		,PlotWidth=Width-BarStart-Right
		,Scale=Value=>BarStart+(Number.isFinite(Value)?Value-Minimum:0)/Range*PlotWidth

		// Sort the graph by score while preserving manual order for ties.
		BarChartSortBox.checked&&Order.sort((AlternativeA,AlternativeB)=>
			Scores[AlternativeB]-Scores[AlternativeA]||AlternativeA-AlternativeB)
		// Embed graph styling so exported SVG files retain their appearance.
		BarChartContents.replaceChildren(
			SVGElement('style',{},`
				:root{
					outline:none
				}
				text{
					font-family:Arial,sans-serif;
					font-size:${FontSize}px
				}
				.Axis{
					stroke:purple;
					stroke-width:1
				}
				.GridLine{
					stroke:rgba(128,0,128,.15);
					stroke-width:1
				}
				.Interactive{
					cursor:pointer;
					outline:none
				}
				.BarSegment:is(:hover,:focus){
					stroke:black;
					stroke-width:2
				}
				.UncertaintyRange:is(:hover,:focus) line{
					stroke:purple;
					stroke-width:4
				}
				:has(.CriterionInteractive:is(:hover,:focus)) :is(.CriterionItem,.BarSegment){
					opacity:.2
				}
				${Array.from({length:32},(_,Criterion)=>
					`:has(.Criterion${Criterion+1}:is(:hover,:focus)) .Criterion${Criterion+1}`
				).join(',\n')}{
					opacity:1
				}
				${Array.from({length:32},(_,Criterion)=>
					`:has(.Criterion${Criterion+1}:is(:hover,:focus)) .CriterionItem.Criterion${Criterion+1} rect`
				).join(',\n')}{
					stroke:black;
					stroke-width:2
				}
				:has(.ComparisonInteractive:is(:hover,:focus)) :is(.CriterionItem,.BarSegment){
					opacity:.2
				}
				:has(.ComparisonInteractive:is(:hover,:focus)) .ComparisonIndexItem{
					opacity:1
				}
				:has(.ComparisonInteractive:is(:hover,:focus)) .ComparisonIndexItem rect{
					stroke:black;
					stroke-width:2
				}
				:has(.AlternativeInteractive:is(:hover,:focus)) .AlternativeItem{
					opacity:.2
				}
				${Array.from({length:32},(_,Alternative)=>
					`:has(.Alternative${Alternative+1}:is(:hover,:focus)) .Alternative${Alternative+1}`
				).join(',\n')}{
					opacity:1
				}
			`)
			,SVGElement('text',{x:Width-10,y:16,'text-anchor':'end',class:'HoverLabel'})
		)
		if(!Alternatives||!Scores.every(Number.isFinite))return
		BarChart.setAttribute('viewBox',`0 0 ${Width} ${Height}`)
		BarChart.setAttribute('width',Width)
		BarChart.setAttribute('height',Height)
		BarChartYAxis.setAttribute('x1',Left)
		BarChartYAxis.setAttribute('y1',Top-(ShowComparison?(ExportWidth?20:14):(ExportWidth?12:9)))
		BarChartYAxis.setAttribute('x2',Left)
		BarChartYAxis.setAttribute('y2',Height-35)
		BarChartXAxis.setAttribute('x1',Left)
		BarChartXAxis.setAttribute('y1',Height-35)
		BarChartXAxis.setAttribute('x2',Width-Right)
		BarChartXAxis.setAttribute('y2',Height-35)
		BarChartContents.append(
			SVGElement('line',{x1:Scale(0),y1:Top-10,x2:Scale(0),y2:Height-35,class:'GridLine'})
		)

		if(RankingMethod=='WSM'){
			for(let Criterion=0;Criterion<Criteria;++Criterion){
				const LegendX=LegendLayout.Positions[Criterion][0]
				,LegendY=LegendLayout.Positions[Criterion][1]
				// Link the legend item to every matching bar segment.
				const LegendItem=SVGElement('g',{
					class:`Interactive CriterionInteractive CriterionItem Criterion${Criterion+1}`
				})
				LegendItem.append(
					SVGElement('rect',{
						x:LegendX,y:LegendY-10,width:12,height:12
						,fill:CriterionColour(Criterion,Criteria),class:`Criterion${Criterion+1}`
					})
					,SVGElement('text',{
						x:LegendX+22,y:LegendY,class:`Criterion${Criterion+1}`
					},CriterionNames[Criterion])
				)
				BarChartContents.append(MakeBarChartInteractive(LegendItem))
			}
		}
		if(ShowComparison){
			const ComparisonLegend=SVGElement('g',{
				class:'Interactive ComparisonInteractive ComparisonIndexItem'
			})
				,ComparisonX=LegendLayout.ComparisonPosition[0]
				,ComparisonY=LegendLayout.ComparisonPosition[1]
			ComparisonLegend.append(
				SVGElement('rect',{
					x:ComparisonX
					,y:ComparisonY-10
					,width:12
					,height:12
					,fill:'gold'
				})
				,SVGElement('text',{
					x:ComparisonX+22
					,y:ComparisonY
				},ComparisonIndexTitle.value||'Comparison Index')
			)
			BarChartContents.append(MakeBarChartInteractive(
				ComparisonLegend
				,ComparisonIndexTitle.value||'Comparison Index'
			))
		}
		for(let Position=0;Position<Alternatives;++Position){
			const Alternative=Order[Position],Y=Top+Position*RowHeight
				// Centre the current bar when this case study has no comparison score.
				,CurrentY=ShowComparison&&Number.isFinite(ComparisonValues[Alternative])
					?(ExportWidth?Y-8:Y-5)
					:Y
			let BarEnd=Scores[Alternative]
			const AlternativeLabel=SVGElement('text',{
				x:AlternativeLabelX,y:Y+5,'text-anchor':'end'
				,class:`Interactive AlternativeInteractive AlternativeItem AlternativeLabel Alternative${Alternative+1}`
			},Names[Alternative])
			BarChartContents.append(MakeBarChartInteractive(
				AlternativeLabel
				,`${Names[Alternative]}: ${FormatValue(Scores[Alternative])}`
			))

			if(RankingMethod=='WSM'){
				let Previous=0
				for(let Criterion=0;Criterion<Criteria;++Criterion){
					const NormalisedScore=Numb(NormalisedRows[Alternative].cells[Criterion+1].firstChild.textContent)
					,Contribution=NormalisedScore*Weights[Criterion]*ScoreScale*ChartScoreScale
					,X=Scale(Previous),Next=Previous+Contribution
					,SegmentWidth=Math.max(Scale(Next)-X,0)
					,Segment=SVGElement('rect',{
						x:X,y:CurrentY-(ExportWidth?12:9),width:SegmentWidth,height:ExportWidth?24:18
						,fill:CriterionColour(Criterion,Criteria)
						,class:`Interactive CriterionInteractive AlternativeItem BarSegment Alternative${Alternative+1} Criterion${Criterion+1}`
					})
					BarChartContents.append(MakeBarChartInteractive(
						Segment
						,`${Names[Alternative]}: ${FormatValue(Contribution)}`
					))
					Previous=Next
				}
				BarEnd=Previous
			}else{
				const X0=Scale(Math.min(0,Scores[Alternative])),X1=Scale(Math.max(0,Scores[Alternative]))
				,Bar=SVGElement('rect',{
					x:X0,y:CurrentY-7,width:Math.max(X1-X0,2),height:14
					,fill:'hsl(270,70%,75%)'
					,class:`Interactive AlternativeInteractive AlternativeItem BarSegment Alternative${Alternative+1}`
				})
				BarChartContents.append(MakeBarChartInteractive(
					Bar
					,`${Names[Alternative]}: ${FormatValue(Scores[Alternative])}`
				))
			}

			if(Uncertainties&&Number.isFinite(UncertaintyValues[Alternative])){
				const LowerBound=BarEnd-UncertaintyValues[Alternative]
				,UpperBound=BarEnd+UncertaintyValues[Alternative]
				,Lower=Scale(LowerBound),Upper=Scale(UpperBound)
				,UncertaintyGroup=SVGElement('g',{
					class:`Interactive AlternativeInteractive AlternativeItem UncertaintyRange Alternative${Alternative+1}`
				})
				UncertaintyGroup.append(
					// Provide a larger invisible pointer target without a transparent fill that Word may render.
					SVGElement('rect',{
						x:Math.min(Lower,Upper)-6
						,y:CurrentY-10
						,width:Math.max(Math.abs(Upper-Lower)+12,20)
						,height:20
						,fill:'none'
						,'pointer-events':'all'
					})
					,SVGElement('line',{x1:Lower,y1:CurrentY,x2:Upper,y2:CurrentY,stroke:'black','stroke-width':2})
					,SVGElement('line',{x1:Lower,y1:CurrentY-6,x2:Lower,y2:CurrentY+6,stroke:'black','stroke-width':2})
					,SVGElement('line',{x1:Upper,y1:CurrentY-6,x2:Upper,y2:CurrentY+6,stroke:'black','stroke-width':2})
				)
				BarChartContents.append(MakeBarChartInteractive(
					UncertaintyGroup
					,`${Names[Alternative]}: ${FormatValue(Scores[Alternative])} ± ${FormatValue(UncertaintyValues[Alternative])}`
				))
			}

			if(ShowComparison&&Number.isFinite(ComparisonValues[Alternative])){
				const ComparisonValue=ComparisonValues[Alternative]
					,ComparisonBar=SVGElement('rect',{
						x:Scale(Math.min(0,ComparisonValue))
						,y:ExportWidth?Y+10:Y+6
						,width:Math.max(
							Scale(Math.max(0,ComparisonValue))-Scale(Math.min(0,ComparisonValue))
							,2
						)
						,height:ExportWidth?12:8
						,fill:'gold'
						,class:`Interactive ComparisonInteractive ComparisonIndexItem AlternativeInteractive AlternativeItem BarSegment Alternative${Alternative+1}`
					})
				BarChartContents.append(
					MakeBarChartInteractive(
						ComparisonBar
						,`${Names[Alternative]}: ${FormatValue(ComparisonValue)}`
					)
					,SVGElement('text',{
						x:Scale(ComparisonValue)+8
						,y:ExportWidth?Y+23:Y+15
						,class:`ComparisonIndexItem AlternativeItem Alternative${Alternative+1}`
					},FormatValue(ComparisonValue))
				)
			}
			// Display the same score and uncertainty shown in RanksTable.
			const FinalValue=Uncertainties
				?`${FormatValue(Scores[Alternative])} ± ${FormatValue(UncertaintyValues[Alternative])}`
				:FormatValue(Scores[Alternative])
				,FinalValueEnd=BarEnd+(
					Uncertainties&&Number.isFinite(UncertaintyValues[Alternative])
						?UncertaintyValues[Alternative]
						:0
				)
			const FinalValueX=Scale(FinalValueEnd)
				,FinalValueIsNegative=FinalValueEnd<0
				,FinalValueOverflows=FinalValueX+8+MeasureText(FinalValue,FontSize)>Width-10
			BarChartContents.append(
				SVGElement('text',{
					x:FinalValueX+(FinalValueIsNegative||FinalValueOverflows?-8:8)
					,y:FinalValueOverflows?CurrentY-(ExportWidth?16:10):CurrentY+5
					,'text-anchor':FinalValueIsNegative||FinalValueOverflows?'end':'start'
					,class:`AlternativeItem Alternative${Alternative+1}`
				},FinalValue)
			)
		}

		for(let Tick=0;Tick<=TickCount;++Tick){
			const Value=RankingMethod.startsWith('P')&&!ChartNormalised
				?Number((Minimum+Tick/10).toFixed(1))
				:Minimum+Range*Tick/TickCount
				,X=Scale(Value)
			BarChartContents.append(
				SVGElement('line',{x1:X,y1:Height-35,x2:X,y2:Height-30,class:'Axis'})
				// Use one decimal place for PROMETHEE and the existing format for other methods.
				,SVGElement('text',{x:X,y:Height-12,'text-anchor':'middle'},
					RankingMethod.startsWith('P')&&!ChartNormalised
						?Value.toFixed(1)
						:FormatValue(Value)
				)
			)
		}
	}
	,UpdateCorrelations=()=>{
		const Criteria=WeightsTable.tHead.rows[0].cells.length-1
			,Scores=Array.from({length:Criteria},(_,Criterion)=>
				Arr.from(StatsTable.tBodies[0].rows).map(Row=>
					Row.cells[Criterion+1].firstChild.value.trim()
				)
			)

		for(let Row=1;Row<=Criteria;++Row){
			for(let Col=Row;Col<=Criteria;++Col){
				const Cell=ScoresCorrelationsTable.rows[Row].cells[Col]
					,MirrorCell=ScoresCorrelationsTable.rows[Col].cells[Row]
					,Complete=Scores[Row-1].every((Score,Alternative)=>
						Score!=''
						&&Scores[Col-1][Alternative]!=''
						&&Number.isFinite(Number(Score))
						&&Number.isFinite(Number(Scores[Col-1][Alternative]))
					)

				if(!Complete){
					Cell.textContent=MirrorCell.textContent=''
					Cell.style.backgroundColor=MirrorCell.style.backgroundColor=''
					Cell.removeAttribute('tabindex')
					MirrorCell.removeAttribute('tabindex')
					continue
				}

				Cell.tabIndex=MirrorCell.tabIndex=0
				Cell.dataset.x=Col
				Cell.dataset.y=Row
				MirrorCell.dataset.x=Row
				MirrorCell.dataset.y=Col

				if(Row==Col){
					Cell.textContent=1
					Cell.style.backgroundColor='RGBA(255,0,0,0.2)'
					continue
				}

				const Cor=Number((CorrelationFunctionCheckbox.checked?SpearmanCorrelation:PearsonCorrelation)(
					Scores[Row-1].map(Number),Scores[Col-1].map(Number)
				))
					,Mag=Math.abs(Cor)
				if(!Number.isFinite(Cor)){
					Cell.textContent=MirrorCell.textContent=''
					Cell.style.backgroundColor=MirrorCell.style.backgroundColor=''
					continue
				}

				Cell.textContent=MirrorCell.textContent=Number(Cor).toFixed(2)
				if(Mag<LowModerateBoundary.value)
					Cell.style.backgroundColor=MirrorCell.style.backgroundColor='RGBA(0,255,0,0.05)'
				else if(Mag<ModerateHighBoundary.value)
					Cell.style.backgroundColor=MirrorCell.style.backgroundColor='RGBA(0,0,255,0.05)'
				else
					Cell.style.backgroundColor=MirrorCell.style.backgroundColor='RGBA(255,0,0,0.05)'
			}
		}
	}
	,PlotComparisonSVG=()=>{
		const SVG=gEBID('ComparisonSVG')
			,Contents=gEBID('ComparisonSVGContents')
			,HoverLabel=gEBID('ComparisonHoverLabel')
			,BestFitLabel=gEBID('ComparisonBestFitLabel')
			,XAxisLabel=gEBID('ComparisonXAxisLabel')
			,YAxisLabel=gEBID('ComparisonYAxisLabel')
			,XGuide=gEBID('ComparisonXGuide')
			,YGuide=gEBID('ComparisonYGuide')
			,XValue=gEBID('ComparisonXValue')
			,YValue=gEBID('ComparisonYValue')
			,CurrentRows=RanksTable.tBodies[0].rows
			,ComparisonRows=ComparisonIndexTable.tBodies[0].rows
			,Points=[]
			,CurrentScores=[]
			,ComparisonScores=[]
		Contents.replaceChildren()
		HoverLabel.textContent=BestFitLabel.textContent=''
		XGuide.style.visibility=YGuide.style.visibility='hidden'
		XValue.style.visibility=YValue.style.visibility='hidden'
		const XAxisTitle=TitleInput.value||'Current Index'
			,ParenthesisIndex=XAxisTitle.lastIndexOf(' (')
		XAxisLabel.replaceChildren(
			ParenthesisIndex<0
				?XAxisTitle
				:doc.createTextNode(XAxisTitle.slice(0,ParenthesisIndex))
			,ParenthesisIndex<0
				?doc.createTextNode('')
				:SVGElement('tspan',{dx:4},XAxisTitle.slice(ParenthesisIndex+1))
		)
		YAxisLabel.textContent=ComparisonIndexTitle.value||'Comparison Index'
		for(let Alternative=0;Alternative<CurrentRows.length;++Alternative){
			const CurrentValue=String(
				CurrentRows[Alternative].cells[3].firstChild.dataset.value
					??CurrentRows[Alternative].cells[3].firstChild.textContent
			).trim()
				,ComparisonValue=ComparisonRows[Alternative].cells[0].firstChild.value.trim()
			if(
				CurrentValue!=''
				&&ComparisonValue!=''
				&&Number.isFinite(Number(CurrentValue))
				&&Number.isFinite(Number(ComparisonValue))
			){
				CurrentScores.push(Number(CurrentValue))
				ComparisonScores.push(Number(ComparisonValue))
				Points.push({
					Alternative
					,Current:Number(CurrentValue)
					,Comparison:Number(ComparisonValue)
				})
			}
		}
		if(!Points.length)return
		const CurrentMaximum=Math.max(...CurrentScores)
			,ComparisonMaximum=Math.max(...ComparisonScores)
			,Left=45,Right=25,Top=45,Bottom=45,Width=500,Height=500
			,ScaleX=Value=>Left+Value/100*(Width-Left-Right)
			,ScaleY=Value=>Height-Bottom-Value/100*(Height-Top-Bottom)
		Points.forEach(Point=>{
			Point.X=CurrentMaximum==0?0:Point.Current/CurrentMaximum*100
			Point.Y=ComparisonMaximum==0?0:Point.Comparison/ComparisonMaximum*100
		})
		const XValues=Points.map(Point=>Point.X)
			,YValues=Points.map(Point=>Point.Y)
			,Correlation=Number((
				CorrelationFunctionCheckbox.checked?SpearmanCorrelation:PearsonCorrelation
			)(XValues,YValues))
			,Magnitude=Math.abs(Correlation)
			,LineColour=Magnitude<Number(LowModerateBoundary.value)
				?'green'
				:Magnitude<Number(ModerateHighBoundary.value)?'blue':'red'
			,BestFit=BestFitLineOLS(XValues,YValues)
		if(BestFit.every(Number.isFinite)){
			const LinePoints=[
				[0,BestFit[1]]
				,[100,BestFit[0]*100+BestFit[1]]
			]
			if(BestFit[0]!=0)
				LinePoints.push(
					[-BestFit[1]/BestFit[0],0]
					,[(100-BestFit[1])/BestFit[0],100]
				)
			const VisibleLinePoints=LinePoints.filter((Point,Index,AllPoints)=>
				Point[0]>=0
				&&Point[0]<=100
				&&Point[1]>=0
				&&Point[1]<=100
				&&AllPoints.findIndex(OtherPoint=>
					Math.abs(OtherPoint[0]-Point[0])<1e-9
					&&Math.abs(OtherPoint[1]-Point[1])<1e-9
				)==Index
			)
			if(VisibleLinePoints.length>=2)
				Contents.append(SVGElement('line',{
					x1:ScaleX(VisibleLinePoints[0][0])
					,y1:ScaleY(VisibleLinePoints[0][1])
					,x2:ScaleX(VisibleLinePoints[1][0])
					,y2:ScaleY(VisibleLinePoints[1][1])
					,class:'BestFitLine'
					,stroke:LineColour
				}))
			BestFitLabel.style.fill=LineColour
			// Keep the correlation and regression equation with the exported graph.
			BestFitLabel.textContent=`${CorrelationFunctionCheckbox.checked?"Spearman's ρ":"Pearson's r"}: ${Correlation.toFixed(2)} | Best fit line: y = ${BestFit[0].toFixed(2)}x ${BestFit[1]<0?'-':'+'} ${Math.abs(BestFit[1]).toFixed(2)}`
		}
		const ClearPoint=()=>{
			HoverLabel.textContent=''
			XGuide.style.visibility=YGuide.style.visibility='hidden'
			XValue.style.visibility=YValue.style.visibility='hidden'
		}
			,ShowPoint=Point=>{
				const X=ScaleX(Point.X),Y=ScaleY(Point.Y)
				,Name=StatsTable.tBodies[0].rows[Point.Alternative].cells[0].firstChild.value
					||`Alternative ${Point.Alternative+1}`
				HoverLabel.textContent=Name
				XGuide.setAttribute('x1',X)
				XGuide.setAttribute('y1',Y)
				XGuide.setAttribute('x2',X)
				XGuide.setAttribute('y2',Height-Bottom)
				YGuide.setAttribute('x1',Left)
				YGuide.setAttribute('y1',Y)
				YGuide.setAttribute('x2',X)
				YGuide.setAttribute('y2',Y)
				XValue.setAttribute('x',X)
				XValue.textContent=`${Point.X.toFixed(1)} (${Point.Current.toFixed(2)})`
				YValue.setAttribute('y',Y-5)
				YValue.textContent=`${Point.Y.toFixed(1)} (${Point.Comparison})`
				XGuide.style.visibility=YGuide.style.visibility='visible'
				XValue.style.visibility=YValue.style.visibility='visible'
			}
		Points.forEach(Point=>{
			const Circle=SVGElement('circle',{
				cx:ScaleX(Point.X)
				,cy:ScaleY(Point.Y)
				,r:5
				,tabindex:0
				,focusable:'true'
				,'data-name':StatsTable.tBodies[0].rows[Point.Alternative].cells[0].firstChild.value
					||`Alternative ${Point.Alternative+1}`
				,'data-x-value':Point.X.toFixed(1)
				,'data-y-value':Point.Y.toFixed(1)
				,'data-current':Point.Current
				,'data-comparison':Point.Comparison
			})
			Circle.addEventListener('pointerenter',()=>ShowPoint(Point),{passive:1})
			Circle.addEventListener('pointerleave',()=>{
				Circle==doc.activeElement||ClearPoint()
			},{passive:1})
			Circle.addEventListener('focus',()=>ShowPoint(Point),{passive:1})
			Circle.addEventListener('blur',ClearPoint,{passive:1})
			Circle.addEventListener('pointerdown',ev=>{
				ev.preventDefault()
				Contents.querySelector('.PointFocus')?.classList.remove('PointFocus')
				Circle.classList.add('PointFocus')
				Circle.focus()
				ShowPoint(Point)
			})
			Contents.append(Circle)
		})
		SVG.onpointerdown=ev=>{
			if(ev.target.closest?.('circle'))return
			const Point=Contents.querySelector('.PointFocus')
			Point?.classList.remove('PointFocus')
			Point?.blur()
			ClearPoint()
		}
	}
	,UpdateComparisonIndex=()=>{
		const Rows=ComparisonIndexTable.tBodies[0].rows
			,Filled=[]
		for(let Alternative=0;Alternative<Rows.length;++Alternative){
			const Value=Rows[Alternative].cells[0].firstChild.value.trim()
				,Score=Number(Value)
			Rows[Alternative].cells[1].textContent=''
			Rows[Alternative].cells[2].textContent=''
			if(Value!=''&&Number.isFinite(Score))
				Filled.push([Alternative,Score])
		}
		if(!Filled.length){
			PlotComparisonSVG()
			return
		}
		const MaximumScore=Math.max(...Filled.map(Item=>Item[1]))
			,Ranks=Rank(Filled.map(Item=>Item[1]))
		for(let Index=0;Index<Filled.length;++Index){
			const Alternative=Filled[Index][0]
				,Score=Filled[Index][1]
			Rows[Alternative].cells[1].textContent=Math.round(
				MaximumScore==0?0:Score/MaximumScore*100
			)
			Rows[Alternative].cells[2].textContent=Ranks[Index]
		}
		PlotComparisonSVG()
		PlotSVG()
	}
	,Ranking=()=>{
		const Weights=Arr.from(WeightsTable.querySelectorAll('tfoot > tr:last-child > td:not(:first-child)')).map(Score=>Score=Numb(Score.textContent)||0)
		UpdateCorrelations()
		if(Arr.from(NormalisedTable.tBodies[0].rows).every(Row=>
			Arr.from(Row.cells).slice(1).every(Score=>
				Score.firstChild?.textContent!=''
				&&Number.isFinite(Number(Score.firstChild.textContent))
			)
		)/*&&Weights.every(Weight=>Weight>0)*/){
			const Criteria=WeightsTable.tHead.rows[0].cells.length-1,Alternatives=StatsTable.tBodies[0].rows.length
			,RankstBodyRows=RanksTable.tBodies[0].rows
			,RankingMethod=RankingMethodSelector.value
			,Uncertainties=UncertaintiesBox.checked
				&&!RankingMethodSelector.value.startsWith('P')
				&&!['STD_EV','Entropy'].includes(WeightingMethodSelector.value)

			const Sums=[],NormalisedSpecs=[],NormalisedUncertainties=[];let Score,FinalUncertainty

			for(let Alternative=0;Alternative<Alternatives;){
				Uncertainties&&(NormalisedUncertainties[Alternative]=
					Arr.from(NormalisedTable.querySelectorAll('tbody > tr:nth-child('+(Alternative+1)+') > td:not(:first-child)')).map(
						Score=>Numb(Score=Score.lastChild.dataset.value??Score.lastChild.textContent)))
				NormalisedSpecs[Alternative]=
					Arr.from(NormalisedTable.querySelectorAll('tbody > tr:nth-child('+(++Alternative)+') > td:not(:first-child)')).map(
						Score=>Numb(Score=Score.firstChild.dataset.value??Score.firstChild.textContent))
			}

			if(RankingMethod.startsWith('P')){
				// PROMETHEE does not calculate uncertainties.
				let AggregatedScores=[],MeanDenominator=1
				RankingMethod.slice(10)=='II'&&(MeanDenominator=Math.max(Alternatives-1,1))
				AggregatedScores=Array.from({length:Alternatives},()=>new Array(Alternatives).fill(0))
				for(let Alternative=-1;++Alternative<Alternatives;){
					for(let Different=-1;++Different<Alternatives;){
						if(Alternative!=Different){
							for(let Criterion=-1,PrefScore;++Criterion<Criteria;){
								PrefScore=(NormalisedSpecs[Alternative][Criterion]-NormalisedSpecs[Different][Criterion])*Weights[Criterion]
								if(PrefScore>0)AggregatedScores[Alternative][Different]+=PrefScore
							}
						}
					}
				}
				for(let Alternative=-1,EnteringScore,LeavingScore;++Alternative<Alternatives;Sums.push(Score)){
					/*--------------Scores--------------*/
					EnteringScore=RankstBodyRows[Alternative].cells[1].firstChild.textContent=
						Numb((Sum(AggregatedScores[Alternative])/MeanDenominator).toFixed(2))
					LeavingScore=0;for(let Different=-1;++Different<Alternatives;)LeavingScore+=AggregatedScores[Different][Alternative]
					LeavingScore/=MeanDenominator;RankstBodyRows[Alternative].cells[2].firstChild.textContent=Numb(LeavingScore.toFixed(2))
					Score=EnteringScore-LeavingScore
					RankstBodyRows[Alternative].cells[3].firstChild.textContent=Score.toFixed(2)
				}
			}else{
				for(let Alternative=-1;++Alternative<Alternatives;Sums.push(Score)){
					if(Uncertainties){
						if(RankingMethod=='WSM'){
							Score=0;FinalUncertainty=0
							for(let Criterion=0,Weight;Criterion<Criteria;++Criterion){
								Weight=Weights[Criterion]
								Score+=NormalisedSpecs[Alternative][Criterion]*Weight
								FinalUncertainty+=(NormalisedUncertainties[Alternative][Criterion]*Weight)**2
							}
							FinalUncertainty**=0.5
							// e.g. Math.sqrt((0.02*0.25)**2+(0.01*1/6)**2+(0.03*0.25)**2) //➜ 0.01
						}else{//RankingMethod=='WPM'
							Score=1;FinalUncertainty=0
							for(let Criterion=0,Weight,NormScore;Criterion<Criteria;++Criterion){
								NormScore=NormalisedSpecs[Alternative][Criterion];Weight=Weights[Criterion]
								// A zero score or weight makes the WPM result zero.
								if(NormScore===0||Weight===0){
									Score=FinalUncertainty=0
									break
								}
								Score*=NormScore**Weight
								FinalUncertainty+=(NormalisedUncertainties[Alternative][Criterion]*Weight/NormScore)**2
							}
							Score&&(FinalUncertainty=Score*FinalUncertainty**0.5)
						}
						RankstBodyRows[Alternative].cells[3].lastChild.textContent=FinalUncertainty.toFixed(2)
					}else{// No Uncertainties
						if(RankingMethod=='WSM'){
							Score=0
							for(let Criterion=0;Criterion<Criteria;++Criterion)
								Score+=NormalisedSpecs[Alternative][Criterion]*Weights[Criterion]

							FinalUncertainty=0
							// e.g. Math.sqrt((0.02*0.25)**2+(0.01*1/6)**2+(0.03*0.25)**2) //➜ 0.01
						}else{//RankingMethod=='WPM'
							Score=1;FinalUncertainty=0
							for(let Criterion=0;Criterion<Criteria;++Criterion)
								Score*=NormalisedSpecs[Alternative][Criterion]**Weights[Criterion]

							FinalUncertainty=0
							// e.g. 0.*Math.sqrt((0.02*0.25/0.39)**2+(0.01*1/6/0.74)**2+(0.03*0.25/1)**2) //➜ 0.0
						}
					}
					RankstBodyRows[Alternative].cells[3].firstChild.textContent=Score.toFixed(2)
				}
			}
			ScoreScale=1

			if(ScoresNormalisationBox.checked){
				const MaximumScore=Math.max(...Sums)

				if(MaximumScore>0){
					ScoreScale=100/MaximumScore

					for(let Alternative=0;Alternative<Alternatives;++Alternative){
						const ScoreCell=RankstBodyRows[Alternative].cells[3]

						Sums[Alternative]*=ScoreScale
						ScoreCell.firstChild.textContent=Math.round(Sums[Alternative])

						if(Uncertainties)
							ScoreCell.lastChild.textContent=
								Math.round(Number(ScoreCell.lastChild.textContent)*ScoreScale)
					}
				}
			}

			// Preserve exact final scores behind their rounded table display.
			for(let Alternative=0;Alternative<Alternatives;++Alternative)
				RankstBodyRows[Alternative].cells[3].firstChild.dataset.value=Sums[Alternative]
			const Ranks=Rank(Sums)
			for(let Alternative=-1;++Alternative<Alternatives;){
				RankstBodyRows[Alternative].cells[4].firstChild.textContent=Ranks[Alternative]
			}
			const Scores=[]
			for(let Criterion=Criteria;Criterion>=0;){
				Scores[Criterion]=Array.from(doc.getElementsByClassName('Criteria'+Criterion--+'Scores')).map(input=>Number(input.value))
			}
			PlotSVG()
			PlotComparisonSVG()
		}else{
			Delete1stAndLastChildren(Arr.from(RanksTable.querySelectorAll('tbody td:not(:first-child)')))
			BarChartContents.replaceChildren()
			PlotComparisonSVG()
		}
	}
	,ScheduleRanking=()=>{
		cancelAnimationFrame(RankingFrame)
		RankingFrame=requestAnimationFrame(()=>{
			RankingFrame=0
			Ranking()
		})
	}
	,ScoresInput=ev=>{
		const Alternatives=StatsTable.tBodies[0].rows.length,Col = ev.target.parentNode.cellIndex
		,CriteriaScores=Arr.from(
			StatsTable.querySelectorAll(`td:nth-child(${Col+1}) > input:first-child`)
		).map(Score=>Score.value.trim())
			.filter(Value=>Value!==''&&Number.isFinite(Number(Value)))
			.map(Number)

		if(CriteriaScores.length==Alternatives+2){
			const BestScore=CriteriaScores.at(-2),WorstScore=CriteriaScores.at(-1)
			,NormalisedRows=NormalisedTable.rows
			,Uncertainties=UncertaintiesBox.checked,Range=BestScore-WorstScore
			let Row=0
			if(BestScore!=WorstScore){
				for(let NormalisedScore,AbsoluteUncertainty,NormalisedUncertainty;Row<Alternatives;){
					/*--------------Score--------------*/
					NormalisedScore=(CriteriaScores[Row]-WorstScore)/Range
					NormalisedScore>1?(NormalisedScore=1):NormalisedScore<0&&(NormalisedScore=0)
					++Row
					// Preserve full precision for calculations while displaying two decimal places.
					NormalisedRows[Row].cells[Col].firstChild.dataset.value=NormalisedScore
					NormalisedRows[Row].cells[Col].firstChild.textContent=Number(NormalisedScore.toFixed(2))
					/*--------------Uncertainty--------------*/
					if(Uncertainties){
						AbsoluteUncertainty=gEBID(`U_A${Row}C${Col}`).value
						if(AbsoluteUncertainty==0||AbsoluteUncertainty=='')AbsoluteUncertainty=0
						NormalisedUncertainty=NormalisedScore===0||NormalisedScore===1
							?0
							:Math.abs(AbsoluteUncertainty/Range)
						NormalisedRows[Row].cells[Col].lastChild.dataset.value=NormalisedUncertainty
						NormalisedRows[Row].cells[Col].lastChild.textContent=Number(NormalisedUncertainty.toFixed(2))
					}
				}
			}else{while(++Row<=Alternatives)NormalisedRows[Row].cells[Col].textContent='Error: BestScore = WorstScore'}
			ScheduleRanking()
		}else{
			Delete1stAndLastChildren(dqSA('#NormalisedTable>tbody td:nth-child('+(Col+1)+'),#RanksTable>tbody td:not(:first-child)'))
			ScheduleRanking()
		}
		// Automatic raw weights depend on raw scores, not best and worst scores.
		if(['STD_EV','Entropy'].includes(WeightingMethodSelector.value))Weighting()

		const IN = ev.target.value, ID = ev.target.id; IN==''?lS.removeItem(ID):lS.setItem(ID,IN)
	}
	,ReRank=()=>{
		const Alt1Scores=StatsTable.tFoot.rows[1].getElementsByTagName('input')//dqSA('[id^=S_A1]')
		for(let S=Alt1Scores.length;--S>=0;)Alt1Scores[S].dispatchEvent(new Ev('input'))
	}
	,DisplayNormalisedWeight=(Cell,Weight)=>{
		Cell.textContent=Weight
		if(Weight==='')delete Cell.dataset.display
		else Cell.dataset.display=Number(Weight).toFixed(2)
	}
	,FillPleaseString='⬆ Fill Please',Not1stCell='td:not(:first-child)'
	,Weighting=()=>{
		// Only manually assigned and AHP weights can be deleted.
		gEBID('DeleteWeightsButton').disabled=[
			'-All Equal-'
			,'STD_EV'
			,'Entropy'
		].includes(WeightingMethodSelector.value)
		/*--------------Relative Weights/Sum Of Weights Ratios--------------*/

			const Criteria=WeightsTable.tHead.rows[0].cells.length-1,Alternatives=StatsTable.tBodies[0].rows.length
			,Weights_tFootRows=WeightsTable.tFoot.rows,WeightingMethod=WeightingMethodSelector.value,Scores=[]
			let RelativeWeights=[]
			switch(WeightingMethod){
				case '-All Equal-':
					RelativeWeights=Arr.from(dqSA('#Weights-Table>tfoot>tr:first-child>td:not(:first-child)')).map(Score=>Score=Numb(Score.textContent))
				break;case 'AHP':
				const ColSums=Array.from({length:Criteria}).fill(0)
				for(let Col=0;++Col<=Criteria;){
					for(let Row=0;++Row<=Criteria;){
						const Cell=WeightsTable.rows[Row].cells[Col],N=Cell.firstChild.value,D=Cell.lastChild.value
						if(N==0||D==0){break}else{ColSums[Col-1]+=N/D}
					}
				}
				if(ColSums.every(C=>C>0)){
					for(let RelativeWeight,Weight=0;++Weight<=Criteria;){
						RelativeWeight=0
						for(let Col=0;++Col<=Criteria;){
							const Cell=WeightsTable.rows[Weight].cells[Col],N=Cell.firstChild.value,D=Cell.lastChild.value
							RelativeWeight+=N/D/ColSums[Col-1]
						}
						const WeightsTabletFoot=WeightsTable.tFoot
						WeightsTabletFoot.rows[0].cells[Weight].textContent=RelativeWeight.toFixed(2)
						DisplayNormalisedWeight(WeightsTabletFoot.rows[1].cells[Weight],RelativeWeight/Criteria)
					}
				//To Do: consistency ratio calculation and comment on its size like correlation comment and colour
				}else{
					for(let Col=0;++Col<=Criteria;){
						WeightsTable.tFoot.rows[0].cells[Col].textContent=FillPleaseString
					}
				}
				break;case 'STD_EV':
					for(let C=-1;++C<Criteria;){
						const Values=Arr.from(
							StatsTable.querySelectorAll('tbody td:nth-child('+(C+2)+') input:first-child')
						).map(Score=>Score.value.trim())

						if(
							Values.length==Alternatives
							&&Values.every(Value=>Value!=''&&Number.isFinite(Number(Value)))
						){
							Scores[C]=Values.map(Number)
							RelativeWeights[C]=STDEV_S(Scores[C])
							WeightsTable.tFoot.rows[0].cells[C+1].textContent=
								RelativeWeights[C].toFixed(2)
						}else
							WeightsTable.tFoot.rows[0].cells[C+1].textContent=''
					}
				break;case 'Entropy':
					for(let C=-1;++C<Criteria;)
						Scores[C]=Arr.from(
							StatsTable.querySelectorAll('tbody td:nth-child('+(C+2)+') input:first-child')
						).map(Score=>Score.value.trim())

					if(
						Alternatives>1
							&&Scores.every(List=>
								List.length==Alternatives
								&&List.every(Value=>
									Value!=''
									&&Number.isFinite(Number(Value))
									&&Number(Value)>=0
								)
								&&Sum(List.map(Number))>0
							)
					){
						for(let C=-1;++C<Criteria;){
							Scores[C]=Scores[C].map(Number)
							const ScoreSum=Sum(Scores[C])
								,Entropy=-Sum(Scores[C].map(Score=>{
									const Proportion=Score/ScoreSum
									// Preserve NaN from log(0) instead of silently altering the equation.
									return Proportion*Math.log(Proportion)
								}))/Math.log(Alternatives)
							RelativeWeights[C]=1-Entropy
							WeightsTable.tFoot.rows[0].cells[C+1].textContent=
								RelativeWeights[C].toFixed(2)
						}
					}else
						for(let C=0;++C<=Criteria;)
							WeightsTable.tFoot.rows[0].cells[C].textContent=''
				break;default:/*'-Manual-'*/
				RelativeWeights=Arr.from(dqSA('#Weights-Table>tfoot>tr:first-child>td:not(:first-child)')).map(Score=>Score=Numb(Score.lastChild.value))
			}
		/*--------------Normalised Weights--------------*/
		if(WeightingMethod!='AHP'){
			const SumOfRelativeWeights=Sum(RelativeWeights)
			if(
				RelativeWeights.length==Criteria
				&&Array.from(RelativeWeights).every(Score=>Number.isFinite(Score)&&Score>=0)
				&&SumOfRelativeWeights>0
			){
				for(let Criterion=0;++Criterion<=Criteria;)
					DisplayNormalisedWeight(
						Weights_tFootRows[1].cells[Criterion]
						,RelativeWeights[Criterion-1]/SumOfRelativeWeights
					)
			}else{
				for(let Criterion=0;++Criterion<=Criteria;)
					DisplayNormalisedWeight(Weights_tFootRows[1].cells[Criterion],'')
			}
		}
		/* May Do: pie, web or bar charts and on the side for weight percentage % for each criterion. Bar chart will be the easiest to make and read,
			so maybe just it. It would be good to use whichever charts a spreadsheet that tests the fairness of dice and coins uses.
		*/
		Ranking()
	}
	,SingleNumInput=ev=>{
		const IN = ev.target.value, Min = Numb(ev.target.getAttribute('min')), Max = Numb(ev.target.getAttribute('max'))
		if (IN != ''){
			if (IN > Max)ev.target.value = Max
			else if (IN == '-' || (IN < Min))ev.target.value = Min
		}
		ClassInput(ev);Weighting();ev.target.select()
	}
	,DimensionNumChange=ev=>{
		const Input=ev.target,Min=Number(Input.min),Max=Number(Input.max)
			,Previous=Number(Input.dataset.previous)
			,Value=Input.value==''||!Number.isFinite(Number(Input.value))
				?Previous
				:Math.min(Math.max(Math.round(Number(Input.value)),Min),Max)
			,Slider=Input.id=='CriteriaNum'?CriteriaSlider:AlternativesSlider
		Input.value=Input.dataset.previous=Value
		Slider.value=Value
		Slider.dispatchEvent(new Ev('input'))
	}
// Cloner functions():
	// Constant Default textContent Spans (0 Text Inputs):
		,S_textContent=()=>{const Span=Create('span');Span.classList.add('S_textContentSpans');return Span} // Statistics
		,U_textContent=()=>{const Span=Create('span');Span.classList.add('U_textContentSpans');Span.append(0);return Span} // Uncertainties
		,R_textContent=()=>{const Span=Create('span');Span.classList.add('R_textContentSpans');Span.append(0);return Span} // Ranks

		,InputsColors=Input=>{
			Input.addEventListener('mouseenter',ev=>Arr.from(gEBCN(ev.target.classList[0])).forEach(Box=>Box.classList.add('Aqua')),{passive:1})
			Input.addEventListener('mouseleave',ev=>Arr.from(gEBCN(ev.target.classList[0])).forEach(Box=>Box.classList.remove('Aqua')),{passive:1})
			Input.addEventListener('focusin',ev=>Arr.from(gEBCN(ev.target.classList[0])).forEach(Box=>Box.classList.add('YellowGreen')),{passive:1})
			Input.addEventListener('focusout',ev=>Arr.from(gEBCN(ev.target.classList[0])).forEach(Box=>Box.classList.remove('YellowGreen')),{passive:1})
		}

		,NumCloner=()=>{
			const NumClone=Create('input');NumClone.type='number'
			InputsColors(NumClone)
			//NumClone.addEventListener('wheel',WheelStep,{passive:false}) // be able to change the number in these input fields by mouse-scrolling on them.
			return NumClone
		}
		,ManualWeightCloner=ID=>{
			const NumClone=NumCloner();NumClone.id=ID;NumClone.style.width='1in'
			NumClone.value=lS.getItem(ID)??''
			NumClone.addEventListener('input',()=>{
				(NumClone.value<0||isNaN(NumClone.value))&&(NumClone.value=0)
				lS.setItem(ID,NumClone.value)
				Weighting()
			},{passive:1})
			return NumClone
		}
		,RatioNumCloner=ClassName=>{
			const NumClone=NumCloner();NumClone.min=0;NumClone.max=9
			NumClone.addEventListener('keydown',SingleNumKeyDown)
			NumClone.addEventListener('input',SingleNumInput,{passive:1})
			NumClone.addEventListener('keydown',EnterTable,{passive:1})
			NumClone.classList.add(ClassName);NumClone.value=lS.getItem(ClassName)??''
			return NumClone
		}
		,TextAreaCloner=(Index,Type,ReadOnly=false)=>{
			const TextAreaClone=Create('textarea'),Class=Type+Index
			TextAreaClone.classList.add(Class)
			TextAreaClone.addEventListener('input',ev=>{
				ClassInput(ev)
				// Keep synchronised read-only criterion names free of raw units or scales.
				if(Class.startsWith('C_'))
					Arr.from(gEBCN(Class)).forEach(Input=>
						Input.readOnly&&(Input.value=NormalisedAxisName(Input.value))
					)
			},{passive:1})
			if(Type=='C_'){
				Type='Criteria'
				if(ReadOnly)TextAreaClone.readOnly=true
			}else{Type='Alternative'
			TextAreaClone.addEventListener('input',()=>{
				cancelAnimationFrame(TextAreaClone.plotFrame)
				// Redraw the native SVG after changing an alternative name.
				TextAreaClone.plotFrame=requestAnimationFrame(()=>{
					PlotSVG()
					PlotComparisonSVG()
				})
			},{passive:true})}
			TextAreaClone.placeholder=`${Type}${Index}Name`
			TextAreaClone.value=lS.getItem(TextAreaClone.classList[0])??''
			// Read-only criterion labels omit their raw unit or scale.
			ReadOnly&&(TextAreaClone.value=NormalisedAxisName(TextAreaClone.value))
			return TextAreaClone
		}
		,ScoreCloner=(Type,AlternativeIndex,CriteriaIndex)=>{
			//Note: I'm re-doing NumClone here to avoid using InputsColors(NumClone) which would highlight all scores in a col unnecessarily
			const NumClone=Create('input');NumClone.type='number'
			//NumClone.addEventListener('wheel',WheelStep,{passive:false})
			NumClone.addEventListener('input',ScoresInput,{passive:1})
			NumClone.addEventListener('keydown',EnterTable,{passive:1})
			NumClone.id=Type+'_A'+AlternativeIndex+'C'+CriteriaIndex
			Type=='S'&&NumClone.classList.add('Criteria'+CriteriaIndex+'Scores')
			Type=='U'&&(NumClone.min=0,NumClone.placeholder=' ');NumClone.value=lS.getItem(NumClone.id)??''
			return NumClone
		}
		,ComparisonScoreCloner=AlternativeIndex=>{
			const NumClone=Create('input')
			NumClone.type='number'
			NumClone.addEventListener('keydown',EnterTable,{passive:1})
			NumClone.id=`ComparisonScore_A${AlternativeIndex}`
			NumClone.value=lS.getItem(NumClone.id)??''
			NumClone.addEventListener('input',ev=>{
				const Value=ev.target.value
				Value==''?lS.removeItem(ev.target.id):lS.setItem(ev.target.id,Value)
				UpdateComparisonIndex()
			},{passive:1})
			return NumClone
		}
		,Num1Cloner=()=>{
			const NumClone=Create('input');NumClone.type='number'
			NumClone.value=1;NumClone.readOnly=true
			return NumClone
		}
	// RollCall functions():
		// RollCall is named after the Halo 3 soundtrack. These are basically functions that add or remove rows and cols.

		,InsertAPHtBodyRow=Criteria=>{
			WeightsTable.tBodies[0].insertRow().insertCell()
				.append(TextAreaCloner(Criteria,'C_',true))
			for(let Row=0;++Row<Criteria;){
				const N='N_R'+Criteria+'C'+Row,D='D_R'+Criteria+'C'+Row
				WeightsTable.rows[Row].insertCell()
					.append(RatioNumCloner(D),' / ',RatioNumCloner(N))
				WeightsTable.tBodies[0].lastChild.insertCell()
					.append(RatioNumCloner(N),' / ',RatioNumCloner(D))
			}
			WeightsTable.tBodies[0].lastChild.insertCell()
				.append(Num1Cloner(),' / ',Num1Cloner())
		}
		,CRollCall=ev=>{
			// console.time('CRollCall')
			const Alternatives=StatsTable.tBodies[0].rows.length
			,IN = ev.target.value,WeightingMethod=WeightingMethodSelector.value
			,Weights_tFootRows=WeightsTable.tFoot.rows

			gEBID('CriteriaNum').value = CriteriaSlider.value = IN; lS.setItem('CriteriaNum',IN)
			let CriteriaIndex=WeightsTable.tHead.rows[0].cells.length-1

			if(CriteriaIndex>IN){//Remove Rows & Cells
				for(const Tables = ['Weights-Table','StatsTable','NormalisedTable'];CriteriaIndex>IN;){
					/* Remove localStorage of last Criterion's name */
					lS.removeItem(WeightsTable.rows[0].lastChild.lastChild.classList[0])

					/* Remove localStorage of last Criterion's scores */
					for(let A=0;++A<=Alternatives;lS.removeItem(`U_A${A}C${CriteriaIndex}`))lS.removeItem(`S_A${A}C${CriteriaIndex}`)
					lS.removeItem('F_A0C'+CriteriaIndex);lS.removeItem('F_A1C'+CriteriaIndex--)

					if(WeightingMethod=='AHP'){
						/* Remove localStorage of last Criterion's weight */
						Object.keys(lS).forEach(Key=>
							new RegExp(`^[ND]_R${CriteriaIndex}C|^[ND]_R\\d+C${CriteriaIndex}$`).test(Key)
							&&lS.removeItem(Key)
						)

						/* Delete Rows Before Cols, As That Saves An Extra Action Per Row */
						WeightsTable.tBodies[0].deleteRow(-1)

					}else if(WeightingMethod=='-Manual-'){
						/* Remove localStorage of last Criterion's weight */
						lS.removeItem(Weights_tFootRows[0].lastChild.lastChild.classList[0])
					}
					for (let T=Tables.length;--T>=0;){
						Arr.from(gEBID(Tables[T]).rows).forEach(Row=>Row.deleteCell(-1))
					}
					let Row=0;do
						ScoresCorrelationsTable.rows[Row++].deleteCell(-1)
					while(Row<=CriteriaIndex)
					ScoresCorrelationsTable.deleteRow(-1)
				}
				Weighting()
			}else{//Insert Rows & Cells
				/*--------------Delete--------------*/
				Delete1stAndLastChildren(dqSA('#RanksTable tbody td:not(:first-child)'))
				const Uncertainties=UncertaintiesBox.checked
				while(CriteriaIndex++<IN){
					/*--------------Criteria--------------*/
					WeightsTable.rows[0].insertCell().append(TextAreaCloner(CriteriaIndex,'C_',true))
					ScoresCorrelationsTable.rows[0].insertCell().append(TextAreaCloner(CriteriaIndex,'C_',true))
					ScoresCorrelationsTable.tBodies[0].insertRow().insertCell().append(TextAreaCloner(CriteriaIndex,'C_',true))
					for(let Row=CriteriaIndex;--Row>0;)
						ScoresCorrelationsTable.tBodies[0].lastElementChild.insertCell()
					for(let Row=CriteriaIndex;--Row>=0;)
						ScoresCorrelationsTable.tBodies[0].rows[Row].insertCell()

					if(WeightingMethod=='-All Equal-'){
						Weights_tFootRows[0].insertCell().textContent=1;Weights_tFootRows[1].insertCell()
					}else{
						Weights_tFootRows[0].insertCell();Weights_tFootRows[1].insertCell().textContent=FillPleaseString
					}
					if(WeightingMethod=='AHP')InsertAPHtBodyRow(CriteriaIndex)
					/*--------------Alternatives--------------*/
					StatsTable.rows[0].insertCell().append(TextAreaCloner(CriteriaIndex,'C_'))
					NormalisedTable.rows[0].insertCell().append(TextAreaCloner(CriteriaIndex,'C_',true))
					for(let Row=0;Row<Alternatives;){
						if(Uncertainties){
							NormalisedTable.tBodies[0].rows[Row].insertCell().append(S_textContent(),' ± ',U_textContent())
							StatsTable.tBodies[0].rows[Row].insertCell().append(
								ScoreCloner('S',++Row,CriteriaIndex),' ± ',ScoreCloner('U',Row,CriteriaIndex))
						}else{
							NormalisedTable.tBodies[0].rows[Row].insertCell().append(S_textContent())
							StatsTable.tBodies[0].rows[Row].insertCell().append(ScoreCloner('S',++Row,CriteriaIndex))
						}
					}
					for(let Rows=2;--Rows>=0;)StatsTable.tFoot.rows[Rows].insertCell().append(ScoreCloner('F',Rows,CriteriaIndex))
				}
				switch(WeightingMethod){
					case '-All Equal-':
						Arr.from(Weights_tFootRows[0].querySelectorAll(Not1stCell)).forEach(Cell=>Cell.textContent=1);Weighting()
					break;case 'AHP':
						Arr.from(Weights_tFootRows[0].querySelectorAll(Not1stCell)).forEach(Cell=>Cell.textContent='')
						Arr.from(Weights_tFootRows[1].querySelectorAll(Not1stCell)).forEach(Cell=>Cell.textContent=FillPleaseString)
					break;case 'STD_EV':
					case 'Entropy':
						Arr.from(Weights_tFootRows[0].querySelectorAll(Not1stCell)).forEach(Cell=>Cell.textContent='')
						Arr.from(Weights_tFootRows[1].querySelectorAll(Not1stCell)).forEach(Cell=>Cell.textContent='Please Fill Scores')
					break;default:/*'-Manual-'*/
						Arr.from(Weights_tFootRows[0].querySelectorAll(Not1stCell)).forEach((Cell,Index)=>{
							Cell.textContent='';Cell.append(ManualWeightCloner('N_'+(Index+1)))
						})
				}
			}
			UpdateComparisonIndex()
			;['-Manual-','STD_EV','Entropy'].includes(WeightingMethod)&&Weighting()
			// console.timeEnd('CRollCall')
		}
		,ARollCall=ev=>{
			// console.time('ARollCall')

			const IN = ev.target.value,CriteriaIndex=WeightsTable.tHead.rows[0].cells.length-1,WeightingMethod=WeightingMethodSelector.value
			gEBID('AlternativesNum').value = AlternativesSlider.value = IN; lS.setItem('AlternativesNum', IN)
			let AlternativesIndex = StatsTable.tBodies[0].rows.length

			if(AlternativesIndex>IN){//Remove Rows & Cells
				while(AlternativesIndex-->IN){
					Arr.from(StatsTable.querySelectorAll('tbody > tr:last-child > td:not(:first-child) > input')).forEach(Input=>lS.removeItem(Input.id))
					lS.removeItem(StatsTable.tBodies[0].lastElementChild.cells[0].lastChild.classList[0])
					StatsTable.tBodies[0].deleteRow(-1)
					RanksTable.tBodies[0].deleteRow(-1)
					NormalisedTable.tBodies[0].deleteRow(-1)
					ComparisonIndexTable.tBodies[0].deleteRow(-1)
					lS.removeItem(`ComparisonScore_A${AlternativesIndex+1}`)
				}
				ReRank()
			}else{//Insert Rows & Cells
				/*--------------Delete--------------*/
				const Uncertainties=UncertaintiesBox.checked
				Delete1stAndLastChildren(dqSA('#RanksTable tbody td:not(:first-child),#NormalisedTable tbody td:not(:first-child)'))
				while(AlternativesIndex++<IN){
					/*--------------Alternatives--------------*/
					const StatsTableRow = StatsTable.tBodies[0].insertRow()
					,RanksTableRow=RanksTable.tBodies[0].insertRow()
					,NormalisedTableRow=NormalisedTable.tBodies[0].insertRow()
					,ComparisonIndexTableRow=ComparisonIndexTable.tBodies[0].insertRow()
					{
						const Tables=[StatsTableRow,RanksTableRow,NormalisedTableRow]
						for (let T=Tables.length;T-->0;)Tables[T].insertCell().append(TextAreaCloner(AlternativesIndex,'A_'))
					}
					ComparisonIndexTableRow.insertCell().append(ComparisonScoreCloner(AlternativesIndex))
					ComparisonIndexTableRow.insertCell()
					ComparisonIndexTableRow.insertCell()

					if(Uncertainties)for(let C=3;C-->0;)RanksTableRow.insertCell().append(S_textContent(),' ± ',U_textContent())
					else{for(let C=3;C-->0;)RanksTableRow.insertCell().append(S_textContent())}
					RanksTableRow.insertCell().append(R_textContent())
					/*--------------Criteria--------------*/
					for(let Col=0;Col++<CriteriaIndex;Uncertainties&&NormalisedTableRow.lastChild.append(' ± ',U_textContent())){
						StatsTableRow.insertCell().append(ScoreCloner('S',AlternativesIndex,Col))
						Uncertainties&&StatsTableRow.lastChild.append(' ± ',ScoreCloner('U',AlternativesIndex,Col))
						NormalisedTableRow.insertCell().append(S_textContent())
					}
				}
			}
			UpdateComparisonIndex()
			// Apply the current ranking-method column visibility to newly added case studies.
			HideFlowCols()
			;['STD_EV','Entropy'].includes(WeightingMethod)&&Weighting()
			// console.timeEnd('ARollCall')
		}

// Event Listeners:
	// Upload.addEventListener & function():
		,HideFlowCols=()=>{
			const RankingMethod=RankingMethodSelector.value
			,PROMETHEE=RankingMethod.startsWith('P')
			,Uncertainties=UncertaintiesBox.checked
				&&!PROMETHEE
				&&!['STD_EV','Entropy'].includes(WeightingMethodSelector.value)
			,showFlows=PROMETHEE&&gEBID('ShowWorkingBox').checked
			,RankRows=RanksTable.tBodies[0].rows
			for(let Alternative=0;Alternative<RankRows.length;++Alternative){
				for(let Cell=1;Cell<=3;++Cell){
					const RankCell=RankRows[Alternative].cells[Cell]
					if(!Uncertainties){
						while(RankCell.childNodes.length>1)RankCell.lastChild.remove()
					}else if(RankCell.childNodes.length==1){
						RankCell.append(' ± ',U_textContent())
					}
				}
			}
			if(PROMETHEE){
				// PROMETHEE labels.
					RanksTable.rows[0].cells[3].replaceChildren('Sum',Create('br'),'Flows Σφ')
					RanksTable.rows[0].cells[4].textContent='Relative\nRanks'
			}else{
				// WSM and WPM labels.
					RanksTable.rows[0].cells[3].textContent='Scores'
					RanksTable.rows[0].cells[4].textContent='Ranks'
			}

			// Show or hide the flow columns (1 = Leaving, 2 = Entering)
				for (let r = 0; r < RanksTable.rows.length; r++) {
					const cells = RanksTable.rows[r].cells;
					// Only adjust if those cells exist (defensive)
					if (cells.length > 2) {
						cells[1].style.display = showFlows ? '' : 'none';
						cells[2].style.display = showFlows ? '' : 'none';
					}
				}
		}
		,TitleInput=gEBID('Title'),Description=gEBID('Description')
		TitleInput.addEventListener('input',IDInput,{passive:1})
		Description.addEventListener('input',ev=>{
			IDInput(ev)
			AutoExpand(Description)
		},{passive:1})
		window.addEventListener('load',()=>{
			/*It's Important To Keep Selects & CheckBoxes Before RollCall Sliders Nums*/
			const RestoreDropdown=(Dropdown,StoredValue)=>{
				if(StoredValue==null)return

				const Options=Arr.from(Dropdown.nextElementSibling.children)
					,StoredIndex=/^\d+$/.test(StoredValue)
						?Number(StoredValue)
						:Options.findIndex(Option=>Option.textContent==StoredValue)

				if(!Options[StoredIndex])return

				Dropdown.value=Options[StoredIndex].textContent
				lS.setItem(Dropdown.id,StoredIndex)
			}

			RestoreDropdown(
				RankingMethodSelector
				,lS.getItem(RankingMethodSelector.id)??lS.getItem('Ranking Method Selector')
			)
			RestoreDropdown(
				WeightingMethodSelector
				,lS.getItem(WeightingMethodSelector.id)
			)
			ScoresNormalisationBox.checked=lS.getItem(ScoresNormalisationBox.id)==1
			// RollCall Sliders Nums:
				/*It's Important To Keep ['AlternativesNum','CriteriaNum'] In That Order To Insert All The Necessary Cells*/
				{const Nums=[gEBID('AlternativesNum'),gEBID('CriteriaNum')]
				for(let N=Nums.length;--N>=0;){
					//Nums[N].addEventListener('wheel',WheelStep,{passive:false}) // be able to change the number in these input fields by mouse-scrolling on them.
					Nums[N].addEventListener('change',DimensionNumChange)
					const LS=lS.getItem(Nums[N].id);LS==null||(Nums[N].value=LS)
					Nums[N].dataset.previous=Nums[N].value
					Nums[N].dispatchEvent(new Ev('change'))
				}}
				HideFlowCols()
			// Text Inputs:
				GetLocalStorageByID(TitleInput)
				GetLocalStorageByID(Description)
				Description.dispatchEvent(new Ev('input'))
				doc.activeElement.blur()
			// Hide Working:
				gEBID('ShowWorkingBox').checked||(gEBID('Working').style='display: none')
				ReRank()

		},{once:1,passive:1});console.timeEnd('Upload')

	// Define Constants After Load For addEventListeners:
		const ImportButton=gEBID('ImportButton'),ImportFile=gEBID('ImportFile')
		,ExportTSV=gEBID('Export-TSV')
		,ExportCSV=gEBID('Export-CSV'),ExportJSON=gEBID('Export-JSON')
		,ResetAppButton=gEBID('Reset-App-Button')
	// Apply localStorage-shaped MCA data:
		,ApplyStoredMCAData=Data=>{
			const MCAKey=Key=>
				/^(?:A_|C_|S_|U_|F_|N_|D_|ComparisonScore_)/.test(Key)
				||[
					'Title'
					,'Description'
					,'ComparisonIndexTitle'
					,'ComparisonIndexBox'
					,'CriteriaNum'
					,'AlternativesNum'
					,'Weighting Method Selector'
					,'Ranking Method Selector'
					,'ShowWorkingBox'
					,'UncertaintiesBox'
					,'Correlation-function-checkbox'
					,'LowModerateBoundary'
					,'ModerateHighBoundary'
					,'GraphPercentagesBox'
					,'BarChartSortBox'
					,'ScoresNormalisationBox'
					,'Demos'
				].includes(Key)
				,Criteria=Number(Data.CriteriaNum??4)
				,Alternatives=Number(Data.AlternativesNum??4)
				,Uncertainties=String(Data.UncertaintiesBox??1)!='0'
				,ShowWorking=String(Data.ShowWorkingBox??1)!='0'

			// Remove only previous MCA Solver data before rebuilding the interface.
			Object.keys(lS).forEach(Key=>MCAKey(Key)&&lS.removeItem(Key))
			TitleInput.value=Data.Title??'';Description.value=Data.Description??''
			Description.dispatchEvent(new Ev('input'))

			UncertaintiesBox.checked===Uncertainties||UncertaintiesBox.click()

			WeightingMethodSelector.value=Data['Weighting Method Selector']??'-Manual-'
			RankingMethodSelector.value=Data['Ranking Method Selector']??'WSM'
			WeightingMethodSelector.dispatchEvent(new Ev('change'))
			RankingMethodSelector.dispatchEvent(new Ev('change'))

			CriteriaSlider.value=Criteria
			gEBID('CriteriaNum').value=Criteria
			CriteriaSlider.dispatchEvent(new Ev('input'))

			AlternativesSlider.value=Alternatives
			gEBID('AlternativesNum').value=Alternatives
			AlternativesSlider.dispatchEvent(new Ev('input'))

			// Store the complete data only after rebuilding has finished deleting obsolete weights.
			Object.entries(Data).forEach(Entry=>lS.setItem(Entry[0],String(Entry[1])))

			// Apply the stored values to the newly created controls.
			dqSA('input[id],textarea[id]').forEach(Input=>{
				if(Object.hasOwn(Data,Input.id))
					Input.value=Data[Input.id]
			})
			dqSA('textarea[class],#Weights-Table input[class]').forEach(Input=>{
				const Key=Input.classList[0]
				if(Object.hasOwn(Data,Key))
					// Keep read-only criterion names free of raw units or scales when loading data.
					Input.value=Input.readOnly&&Key.startsWith('C_')
						?NormalisedAxisName(Data[Key])
						:Data[Key]
			})
			UncertaintiesBox.checked=Uncertainties
			gEBID('ShowWorkingBox').checked=ShowWorking
			CorrelationFunctionCheckbox.checked=String(Data['Correlation-function-checkbox']??0)!='0'
			GraphPercentagesBox.checked=String(Data.GraphPercentagesBox??0)!='0'
			BarChartSortBox.checked=String(Data.BarChartSortBox??0)!='0'
			ScoresNormalisationBox.checked=String(Data.ScoresNormalisationBox??0)!='0'
			ComparisonIndexBox.checked=String(Data.ComparisonIndexBox??0)!='0'
			LowModerateBoundary.value=Data.LowModerateBoundary??LowModerateBoundary.defaultValue
			ModerateHighBoundary.value=Data.ModerateHighBoundary??ModerateHighBoundary.defaultValue

			gEBID('Working').style.display=ShowWorking?'block':'none'
			CorrelationFunctionCheckbox.dispatchEvent(new Ev('input'))
			HideFlowCols()

			// Recalculate every normalised-score column after all values are present.
			for(let Criterion=1;Criterion<=Criteria;++Criterion)
				gEBID(`F_A0C${Criterion}`).dispatchEvent(new Ev('input'))

			Weighting()
			UpdateComparisonIndex()
		}
	// Delimited data import and export:
		const ParseDelimited=(Text,Delimiter)=>{

			const Rows=[[]]
			let Value='',Quoted=false

			Text=Text.replace(/^\uFEFF/,'')

			for(let Index=0;Index<Text.length;++Index){
				const Character=Text[Index]

				if(Quoted){
					if(Character=='"'){
						if(Text[Index+1]=='"'){
							Value+='"'
							++Index
						}else
							Quoted=false
					}else
						Value+=Character
				}else if(Character=='"'){
					Quoted=true
				}else if(Character==Delimiter){
					Rows.at(-1).push(Value)
					Value=''
				}else if(Character=='\r'||Character=='\n'){
					if(Character=='\r'&&Text[Index+1]=='\n')++Index
					Rows.at(-1).push(Value)
					Rows.push([])
					Value=''
				}else
					Value+=Character
			}

			if(Quoted)return

			Rows.at(-1).push(Value)
			if(Rows.at(-1).length==1&&Rows.at(-1)[0]=='')Rows.pop()

			return Rows
		}
		,DelimitedBoolean=Value=>String(Value).toLowerCase()=='true'||Value=='1'
		,ImportDelimitedData=(Text,Delimiter)=>{
			const Rows=ParseDelimited(Text,Delimiter)

			if(!Rows||Rows.length<4||Rows[0][0]!='Criteria'){
				alert('This is not a valid MCA Solver data file.')
				return
			}

			const Settings=Object.fromEntries(
				Rows.filter(Row=>[
					'Weighting Method'
					,'Ranking Method'
					,'Use Uncertainties?'
					,'Uncertainties?'
					,'Spearman Correlation?'
					,'Show Working?'
					,'Sort Bar Chart?'
					,'Graph Percentages?'
					,'Normalise Maximum Score?'
					,'Low Boundary'
					,'High Boundary'
				].includes(Row[0]))
				.map(Row=>[Row[0],Row[1]])
			)
				,WeightingMethod=Settings['Weighting Method']
				,RankingMethod=Settings['Ranking Method']
				,Uncertainties=DelimitedBoolean(
					Settings['Use Uncertainties?']??Settings['Uncertainties?']
				)
				,Separator=Rows[0].indexOf('-')
				,Criteria=Uncertainties?(Separator-1)/2:Separator-1
				,BestRow=Rows.findIndex(Row=>Row[0]=='Best Possible Score')
				,WorstRow=Rows.findIndex(Row=>Row[0]=='Worst Possible Score')
				,Alternatives=BestRow-2
				,AHPMatrixRow=Rows.findIndex(Row=>Row[0]=='AHP Pairwise Matrix')
				,LowBoundary=Number(Settings['Low Boundary'])
				,HighBoundary=Number(Settings['High Boundary'])

			if(
				!Number.isInteger(Criteria)
				||Criteria<2
				||Criteria>32
				||Alternatives<1
				||Alternatives>32
				||BestRow<2
				||WorstRow!=BestRow+1
				||!Number.isFinite(LowBoundary)
				||!Number.isFinite(HighBoundary)
				||LowBoundary<.01
				||HighBoundary>.99
				||LowBoundary>=HighBoundary
				||!['-All Equal-','-Manual-','STD_EV','Entropy','AHP'].includes(WeightingMethod)
				||!['WSM','WPM','PROMETHEE I','PROMETHEE II'].includes(RankingMethod)
			){
				alert('The MCA Solver data file has an invalid structure.')
				return
			}

			if(
				WeightingMethod=='AHP'
				&&(
					AHPMatrixRow<0
					||Rows[AHPMatrixRow+1]?.[0]!='Criteria \\ Criteria'
					||Rows.slice(AHPMatrixRow+2,AHPMatrixRow+Criteria+2).length!=Criteria
					||Rows.slice(AHPMatrixRow+2,AHPMatrixRow+Criteria+2).some(
						Row=>Row.length<Criteria+1
							||Row.slice(1,Criteria+1).some(Value=>
								Value.split('/').length!=2
								||Value.split('/').some(NumberValue=>
									NumberValue.trim()==''||!Number.isFinite(Number(NumberValue))
								)
							)
					)
				)
			){
				alert('This AHP file does not contain a valid pairwise matrix.')
				return
			}

			const TitleRow=Rows.find(Row=>Row.includes('Title'))
				,DescriptionRow=Rows.find(Row=>Row.includes('Description'))
				,TitleColumn=TitleRow?.indexOf('Title')
				,DescriptionColumn=DescriptionRow?.indexOf('Description')
				,SetStoredValue=(Key,Value)=>{
					Value=String(Value??'')
					Value==''?lS.removeItem(Key):lS.setItem(Key,Value)
				}

			Object.keys(lS).forEach(Key=>
				/^(?:A_|C_|S_|U_|F_|N_|D_|ComparisonScore_)/.test(Key)
					||['ComparisonIndexTitle','ComparisonIndexBox'].includes(Key)
					?lS.removeItem(Key)
					:undefined
			)

			WeightingMethodSelector.value=WeightingMethod
			RankingMethodSelector.value=RankingMethod
			SetStoredValue('Weighting Method Selector',WeightingMethod)
			SetStoredValue('Ranking Method Selector',RankingMethod)

			if(UncertaintiesBox.checked!=Uncertainties)
				UncertaintiesBox.click()

			WeightingMethodSelector.dispatchEvent(new Ev('change'))

			CriteriaSlider.value=Criteria
			gEBID('CriteriaNum').value=Criteria
			CriteriaSlider.dispatchEvent(new Ev('input'))

			AlternativesSlider.value=Alternatives
			gEBID('AlternativesNum').value=Alternatives
			AlternativesSlider.dispatchEvent(new Ev('input'))

			for(let Criterion=1;Criterion<=Criteria;++Criterion){
				const Column=Uncertainties?Criterion*2-1:Criterion
					,Name=Rows[0][Column]
					,Weight=Rows[1][Column]

				dqSA(`.C_${Criterion}`).forEach(Input=>Input.value=Name)
				SetStoredValue(`C_${Criterion}`,Name)

				if(WeightingMethod=='-Manual-'){
					const WeightInput=gEBID(`N_${Criterion}`)
					WeightInput.value=Weight
					SetStoredValue(`N_${Criterion}`,Weight)
				}
			}

			if(WeightingMethod=='AHP'){
				for(let Row=1;Row<=Criteria;++Row){
					for(let Column=1;Column<=Criteria;++Column){
						if(Row==Column)continue

						const Values=Rows[AHPMatrixRow+Row+1][Column].split('/')
							,Cell=WeightsTable.tBodies[0].rows[Row-1].cells[Column]
							,Numerator=Cell.firstChild
							,Denominator=Cell.lastChild

						Numerator.value=Values[0].trim()
						Denominator.value=Values[1].trim()
						SetStoredValue(Numerator.classList[0],Numerator.value)
						SetStoredValue(Denominator.classList[0],Denominator.value)
					}
				}
			}

			for(let Alternative=1;Alternative<=Alternatives;++Alternative){
				const Row=Rows[Alternative+1]
					,Name=Row[0]

				dqSA(`.A_${Alternative}`).forEach(Input=>Input.value=Name)
				SetStoredValue(`A_${Alternative}`,Name)

				for(let Criterion=1;Criterion<=Criteria;++Criterion){
					const Column=Uncertainties?Criterion*2-1:Criterion
						,Score=gEBID(`S_A${Alternative}C${Criterion}`)

					Score.value=Row[Column]??''
					SetStoredValue(Score.id,Score.value)

					if(Uncertainties){
						const Uncertainty=gEBID(`U_A${Alternative}C${Criterion}`)
						Uncertainty.value=Row[Column+1]??''
						SetStoredValue(Uncertainty.id,Uncertainty.value)
					}
				}
			}

			const ComparisonColumn=Rows[0].indexOf('Comparison Index Scores & Title')
			ComparisonIndexBox.checked=ComparisonColumn>=0
			SetStoredValue('ComparisonIndexBox',Number(ComparisonIndexBox.checked))
			if(ComparisonColumn>=0){
				ComparisonIndexTitle.value=Rows[0][ComparisonColumn+1]??''
				SetStoredValue(ComparisonIndexTitle.id,ComparisonIndexTitle.value)
				for(let Alternative=1;Alternative<=Alternatives;++Alternative){
					const Input=gEBID(`ComparisonScore_A${Alternative}`)
					Input.value=Rows[Alternative+1][ComparisonColumn]??''
					SetStoredValue(Input.id,Input.value)
				}
				UpdateComparisonIndex()
			}
			for(let Criterion=1;Criterion<=Criteria;++Criterion){
				const Column=Uncertainties?Criterion*2-1:Criterion
					,Best=gEBID(`F_A0C${Criterion}`)
					,Worst=gEBID(`F_A1C${Criterion}`)
				Best.value=Rows[BestRow][Column]??''
				Worst.value=Rows[WorstRow][Column]??''
				SetStoredValue(Best.id,Best.value)
				SetStoredValue(Worst.id,Worst.value)
			}

			if(TitleRow){
				TitleInput.value=TitleRow[TitleColumn+1]??''
				SetStoredValue('Title',TitleInput.value)
			}

			if(DescriptionRow){
				Description.value=DescriptionRow[DescriptionColumn+1]??''
				SetStoredValue('Description',Description.value)
				Description.dispatchEvent(new Ev('input'))
			}

			CorrelationFunctionCheckbox.checked=DelimitedBoolean(Settings['Spearman Correlation?'])
			gEBID('ShowWorkingBox').checked=DelimitedBoolean(Settings['Show Working?'])
			BarChartSortBox.checked=DelimitedBoolean(Settings['Sort Bar Chart?'])
			GraphPercentagesBox.checked=DelimitedBoolean(Settings['Graph Percentages?'])
			ScoresNormalisationBox.checked=DelimitedBoolean(Settings['Normalise Maximum Score?'])
			LowModerateBoundary.value=LowBoundary
			ModerateHighBoundary.value=HighBoundary

			SetStoredValue('LowModerateBoundary',LowModerateBoundary.value)
			SetStoredValue('ModerateHighBoundary',ModerateHighBoundary.value)
			SetStoredValue('UncertaintiesBox',Number(UncertaintiesBox.checked))
			SetStoredValue('Correlation-function-checkbox',Number(CorrelationFunctionCheckbox.checked))
			SetStoredValue('ShowWorkingBox',Number(gEBID('ShowWorkingBox').checked))
			SetStoredValue('BarChartSortBox',Number(BarChartSortBox.checked))
			SetStoredValue('GraphPercentagesBox',Number(GraphPercentagesBox.checked))
			SetStoredValue('ScoresNormalisationBox',Number(ScoresNormalisationBox.checked))
			gEBID('Working').style.display=gEBID('ShowWorkingBox').checked?'block':'none'
			CorrelationFunctionCheckbox.dispatchEvent(new Ev('input'))
			HideFlowCols()

			// Generate every normalised-score column after all imported values are ready.
			for(let Criterion=1;Criterion<=Criteria;++Criterion)
				gEBID(`F_A0C${Criterion}`).dispatchEvent(new Ev('input'))

			Weighting()
		}
		,ImportData=async File=>{
			const Extension=File.name.toLowerCase().split('.').pop()

			if(Extension=='json'){
				const Data=await ImportLocalStorageJSON(File)

				// Apply the complete localStorage snapshot without reloading the page.
				ApplyStoredMCAData(Data)
				return
			}

			if(Extension=='tsv'){
				ImportDelimitedData(await File.text(),'\t')
				return
			}

			if(Extension=='csv'){
				ImportDelimitedData(await File.text(),',')
				return
			}

			throw new Error('Unsupported format')
		}

		ImportButton.addEventListener('click',()=>ImportFile.click())
		ImportFile.addEventListener('change',async()=>{
			const File=ImportFile.files[0]
			if(!File)return

			await ImportData(File)
			ImportFile.value=''
		})
		const DelimitedField=(Value,Delimiter)=>{
			Value=String(Value??'').replace(/\r\n|\r|\n/g,' ')
			return Value.includes(Delimiter)||Value.includes('"')
				?`"${Value.replaceAll('"','""')}"`
				:Value
		}
		,SerializeDelimited=(Rows,Delimiter)=>Rows.map(
			Row=>Row.map(Value=>DelimitedField(Value,Delimiter)).join(Delimiter)
		).join('\r\n')
		,DownloadDelimitedData=(Delimiter,Extension,MIMEType)=>{
			const Criteria=Number(CriteriaSlider.value)
				,Alternatives=Number(AlternativesSlider.value)
				,RankingMethod=RankingMethodSelector.value
				,RanksTableCols=['WSM','WPM'].includes(RankingMethod)?2:0
				,Rows=[['Criteria']]
				,WeightsRow=['Case Study \\ Weight']

			if(UncertaintiesBox.checked){
				for(let Criterion=0;++Criterion<=Criteria;)
					Rows[0].push(WeightsTable.rows[0].cells[Criterion].firstChild.value,'±')

				Rows[0].push('-')

				for(let Column=RanksTableCols;++Column<4;)
					Rows[0].push(RanksTable.rows[0].cells[Column].textContent.replace('Scores(','Scores ('),'±')

				Rows[0].push(RanksTable.rows[0].cells[4].textContent)

				for(let Criterion=0;++Criterion<=Criteria;){
					const WeightCell=WeightsTable.tFoot.rows[0].cells[Criterion]
						,ExportedWeight=WeightingMethodSelector.value=='-Manual-'
							?WeightCell.lastChild.value
							:WeightsTable.tFoot.rows[1].cells[Criterion].textContent

					WeightsRow.push(ExportedWeight,'')
				}

				Rows.push(WeightsRow)

				for(let Alternative=0;++Alternative<=Alternatives;){
					const Row=[StatsTable.rows[Alternative].cells[0].firstChild.value]

					for(let Criterion=0;++Criterion<=Criteria;)
						Row.push(
							StatsTable.rows[Alternative].cells[Criterion].firstChild.value
							,StatsTable.rows[Alternative].cells[Criterion].lastChild.value
						)

					Row.push('')

					for(let Column=RanksTableCols;++Column<4;)
						Row.push(
							RanksTable.rows[Alternative].cells[Column].firstChild.textContent
							,RanksTable.rows[Alternative].cells[Column].lastChild.textContent
						)

					Row.push(RanksTable.rows[Alternative].cells[4].textContent)
					Rows.push(Row)
				}

				for(let Boundary=0;Boundary<2;++Boundary){
					const Row=[Boundary?'Worst Possible Score':'Best Possible Score']

					for(let Criterion=0;++Criterion<=Criteria;)
						Row.push(StatsTable.tFoot.rows[Boundary].cells[Criterion].firstChild.value,'')

					Rows.push(Row)
				}
			}else{
				for(let Criterion=0;++Criterion<=Criteria;)
					Rows[0].push(WeightsTable.rows[0].cells[Criterion].firstChild.value)

				Rows[0].push('-')

				for(let Column=RanksTableCols;++Column<5;)
					Rows[0].push(RanksTable.rows[0].cells[Column].textContent.replace('Scores(','Scores ('))

				for(let Criterion=0;++Criterion<=Criteria;){
					const WeightCell=WeightsTable.tFoot.rows[0].cells[Criterion]
						,ExportedWeight=WeightingMethodSelector.value=='-Manual-'
							?WeightCell.lastChild.value
							:WeightsTable.tFoot.rows[1].cells[Criterion].textContent

					WeightsRow.push(ExportedWeight)
				}

				Rows.push(WeightsRow)

				for(let Alternative=0;++Alternative<=Alternatives;){
					const Row=[StatsTable.rows[Alternative].cells[0].firstChild.value]

					for(let Criterion=0;++Criterion<=Criteria;)
						Row.push(StatsTable.rows[Alternative].cells[Criterion].firstChild.value)

					Row.push('')

					for(let Column=RanksTableCols;++Column<5;)
						Row.push(RanksTable.rows[Alternative].cells[Column].textContent)

					Rows.push(Row)
				}

				for(let Boundary=0;Boundary<2;++Boundary){
					const Row=[Boundary?'Worst Possible Score':'Best Possible Score']

					for(let Criterion=0;++Criterion<=Criteria;)
						Row.push(StatsTable.tFoot.rows[Boundary].cells[Criterion].firstChild.value)

					Rows.push(Row)
				}
			}

			if(ComparisonIndexBox.checked){
				Rows[0].push('-','Comparison Index Scores & Title',ComparisonIndexTitle.value)
				Rows[1].push('','','')
				for(let Alternative=1;Alternative<=Alternatives;++Alternative)
					Rows[Alternative+1].push(
						''
						,ComparisonIndexTable.tBodies[0].rows[Alternative-1].cells[0].firstChild.value
						,''
					)
				Rows[Alternatives+2].push('','','')
				Rows[Alternatives+3].push('','','')
			}
			Rows.push(
				[]
				,['Weighting Method',WeightingMethodSelector.value]
				,['Ranking Method',RankingMethod]
				,['Use Uncertainties?',UncertaintiesBox.checked]
				,['Spearman Correlation?',CorrelationFunctionCheckbox.checked]
				,['Show Working?',gEBID('ShowWorkingBox').checked]
				,['Sort Bar Chart?',BarChartSortBox.checked]
				,['Graph Percentages?',GraphPercentagesBox.checked]
				,['Normalise Maximum Score?',ScoresNormalisationBox.checked]
				,['High Boundary',ModerateHighBoundary.value]
				,['Low Boundary',LowModerateBoundary.value]
			)

			if(WeightingMethodSelector.value=='AHP'){
				Rows.push(
					[]
					,['AHP Pairwise Matrix']
					,[
						'Criteria \\ Criteria'
						,...Array.from(
							WeightsTable.rows[0].cells
							,Cell=>Cell.firstChild.value
						).slice(1)
					]
				)

				for(let Row=1;Row<=Criteria;++Row){
					const MatrixRow=[
						WeightsTable.tBodies[0].rows[Row-1].cells[0].firstChild.value
					]

					for(let Column=1;Column<=Criteria;++Column){
						const Cell=WeightsTable.tBodies[0].rows[Row-1].cells[Column]

						MatrixRow.push(
							`${Cell.firstChild.value}/${Cell.lastChild.value}`
						)
					}

					Rows.push(MatrixRow)
				}
			}

			const TitleRow=Array(Rows[0].length).fill('')
				,DescriptionRow=Array(Rows[0].length).fill('')

			TitleRow.push('Title',TitleInput.value)
			DescriptionRow.push('Description',Description.value)
			Rows.push(TitleRow,DescriptionRow)

			return new Blob(
				['\uFEFF',SerializeDelimited(Rows,Delimiter)]
				,{type:`${MIMEType};charset=utf-8`}
			)
		}
		,GetMCA_JSONBlob=()=>{
			const MCAKey=Key=>
				/^(?:A_|C_|S_|U_|F_|N_|D_|ComparisonScore_)/.test(Key)
				||[
					'Title'
					,'Description'
					,'ComparisonIndexTitle'
					,'ComparisonIndexBox'
					,'CriteriaNum'
					,'AlternativesNum'
					,'Weighting Method Selector'
					,'Ranking Method Selector'
					,'ShowWorkingBox'
					,'UncertaintiesBox'
					,'Correlation-function-checkbox'
					,'LowModerateBoundary'
					,'ModerateHighBoundary'
					,'GraphPercentagesBox'
					,'BarChartSortBox'
					,'ScoresNormalisationBox'
					,'Demos'
				].includes(Key)
				,Data=Object.fromEntries(
					Array.from({length:lS.length},(_,Index)=>lS.key(Index))
						.filter(MCAKey)
						.map(Key=>[Key,lS.getItem(Key)])
				)

			// Export the current methods instead of potentially stale legacy localStorage values.
			Data['Weighting Method Selector']=WeightingMethodSelector.value
			Data['Ranking Method Selector']=RankingMethodSelector.value

			// Include the current editable AHP pairwise values.
			if(WeightingMethodSelector.value=='AHP')
				dqSA('#Weights-Table tbody input:not([readonly])').forEach(Input=>{
					const Key=Input.classList[0]

					if(Input.value=='')
						delete Data[Key]
					else
						Data[Key]=Input.value
				})

			return new Blob(
				[JSON.stringify(Data,null,'\t')]
				,{type:'application/json;charset=utf-8'}
			)
		}
		,DownloadDataFallback=(Blob,Extension)=>{
			const RankingMethod=RankingMethodSelector.value||RankingMethodSelector.placeholder
				,StoredRankingMethod=lS.getItem('Ranking Method Selector')
				,Link=Create('a')
				,URLReference=URL.createObjectURL(Blob)

			Link.href=URLReference
			Link.download=`${TitleInput.value||doc.title} User Inputs.${Extension}`
			Link.hidden=true
			doc.body.append(Link)
			Link.click()
			Link.remove()

			RankingMethodSelector.value=RankingMethod
			RankingMethodSelector.placeholder=RankingMethod
			StoredRankingMethod==null
				?lS.removeItem('Ranking Method Selector')
				:lS.setItem('Ranking Method Selector',StoredRankingMethod)

			setTimeout(()=>URL.revokeObjectURL(URLReference))
		}
		// Export each data format directly from its corresponding button.
		;[ExportTSV,ExportCSV,ExportJSON].forEach(Button=>
			Button.addEventListener('pointerdown',ev=>ev.preventDefault())
		)

		ExportTSV.addEventListener('click',()=>
			DownloadDataFallback(
				DownloadDelimitedData('\t','tsv','text/tab-separated-values')
				,'tsv'
			)
		)
		ExportCSV.addEventListener('click',()=>
			DownloadDataFallback(
				DownloadDelimitedData(',','csv','text/csv')
				,'csv'
			)
		)
		ExportJSON.addEventListener('click',()=>{
			// Synchronise the current AHP pairwise values before exporting localStorage.
			if(WeightingMethodSelector.value=='AHP')
				dqSA('#Weights-Table tbody input:not([readonly])').forEach(Input=>{
					const Key=Input.classList[0]

					Input.value==''?lS.removeItem(Key):lS.setItem(Key,Input.value)
				})

			DownloadDataFallback(
				GetMCA_JSONBlob()
				,'json'
			)
		})
	// Reset-App-Button.addEventListener:
		ResetAppButton.addEventListener('click',()=>{
			const MCAKeys=Key=>
				/^(?:A_|C_|S_|U_|F_|N_|D_|ComparisonScore_)/.test(Key)
				||[
					'Title'
					,'Description'
					,'ComparisonIndexTitle'
					,'ComparisonIndexBox'
					,'CriteriaNum'
					,'AlternativesNum'
					,'Weighting Method Selector'
					,'Ranking Method Selector'
					,'ShowWorkingBox'
					,'UncertaintiesBox'
					,'Correlation-function-checkbox'
					,'LowModerateBoundary'
					,'ModerateHighBoundary'
					,'GraphPercentagesBox'
					,'BarChartSortBox'
					,'ScoresNormalisationBox'
					,'Demos'
				].includes(Key)

			// Restore the default interface without reloading the page.
			TitleInput.value=''
			Description.value=''
			Description.dispatchEvent(new Ev('input'))

			WeightingMethodSelector.value='-Manual-'
			RankingMethodSelector.value='WSM'
			WeightingMethodSelector.dispatchEvent(new Ev('change'))
			RankingMethodSelector.dispatchEvent(new Ev('change'))

			CriteriaSlider.value=4
			CriteriaSlider.dispatchEvent(new Ev('input'))
			AlternativesSlider.value=4
			AlternativesSlider.dispatchEvent(new Ev('input'))

			UncertaintiesBox.checked=true
			gEBID('ShowWorkingBox').checked=true
			CorrelationFunctionCheckbox.checked=false
			GraphPercentagesBox.checked=false
			BarChartSortBox.checked=false
			ScoresNormalisationBox.checked=false
			ComparisonIndexBox.checked=false
			ComparisonIndexTitle.value=''
			dqSA('#ComparisonIndexTable tbody input').forEach(Input=>Input.value='')
			UpdateComparisonIndex()
			LowModerateBoundary.value=LowModerateBoundary.defaultValue
			ModerateHighBoundary.value=ModerateHighBoundary.defaultValue

			gEBID('DeleteCriteriaButton').click()
			gEBID('DeleteAlternativesButton').click()
			gEBID('DeleteScoresButton').click()
			gEBID('DeleteWeightsButton').click()
			gEBID('DeleteUncertaintiesButton').click()

			gEBID('Working').style.display='block'
			CorrelationFunctionCheckbox.dispatchEvent(new Ev('input'))
			HideFlowCols()
			Weighting()

			// Keep only unrelated localStorage belonging to other applications.
			Object.keys(lS).forEach(Key=>MCAKeys(Key)&&lS.removeItem(Key))
		})
	// 🖨️ PrintPage Button.addEventListener:
		// gEBID('🖨️').addEventListener('click',()=>window.print())

		CorrelationFullScreenButton.addEventListener('click',FullScreen)
		gEBID('ComparisonGraphFullScreenButton').addEventListener('click',FullScreen)
		BarChartFullScreenButton.addEventListener('click',FullScreen)
		CriteriaSlider.nextElementSibling.addEventListener('click',()=>{const S=gEBID('CriteriaNum');--S.value;S.dispatchEvent(new Ev('change'))})
		CriteriaSlider.nextElementSibling.nextElementSibling.addEventListener('click',()=>{const S=gEBID('CriteriaNum');++S.value;S.dispatchEvent(new Ev('change'))})
		AlternativesSlider.nextElementSibling.addEventListener('click',()=>{const S=gEBID('AlternativesNum');--S.value;S.dispatchEvent(new Ev('change'))})
		AlternativesSlider.nextElementSibling.nextElementSibling.addEventListener('click',()=>{const S=gEBID('AlternativesNum');++S.value;S.dispatchEvent(new Ev('change'))})
	// Sliders.addEventListeners:
		CriteriaSlider.addEventListener('input',CRollCall,{passive:1})
		AlternativesSlider.addEventListener('input',ARollCall,{passive:1})
	// DeleteCriteriaButton.addEventListeners:
		{const Element = gEBID('DeleteCriteriaButton'),Targets='[class^=C_]'
			Element.addEventListener('click', ()=>{
				DeleteValues(dqSA(Targets));Object.keys(localStorage).forEach(Key=>Key.startsWith('C_')&&localStorage.removeItem(Key))
			})
		}
	// DeleteAlternativesButton.addEventListener:
		{const Element = gEBID('DeleteAlternativesButton'),Targets='[class^=A_]'
			Element.addEventListener('click', ()=>{
				DeleteValues(dqSA(Targets));Object.keys(localStorage).forEach(Key=>Key.startsWith('A_')&&localStorage.removeItem(Key));PlotSVG()
			})
		}
	// DeleteScoresButton.addEventListener:
		{const Element = gEBID('DeleteScoresButton'),Targets=['[id^=S_],[id^=F_]','[class^=S_]','[class^=R_],[class^=U_]']
			Element.addEventListener('click', ()=>{
				DeleteValues(dqSA(Targets[0]));DeleteTextContents(dqSA(Targets[1]));TextContents0(dqSA(Targets[2]));Weighting();PlotSVG()
				Object.keys(localStorage).forEach(Key=>(Key.startsWith('S_')||Key.startsWith('F_'))&&localStorage.removeItem(Key))
			})
		}
	// DeleteComparisonIndex.addEventListener:
		{
			const Element=gEBID('DeleteComparisonIndex')
			Element.addEventListener('click',()=>{
				ComparisonIndexTitle.value=''
				lS.removeItem(ComparisonIndexTitle.id)
				dqSA('#ComparisonIndexTable tbody input').forEach(Input=>{
					Input.value=''
					lS.removeItem(Input.id)
				})
				UpdateComparisonIndex()
			})
		}
		{const Element = gEBID('DeleteUncertaintiesButton'),Targets=['[id^=U_]','[class^=U_]']
			Element.addEventListener('click', ()=>{
				DeleteValues(dqSA(Targets[0]));TextContents0(dqSA(Targets[1]));PlotSVG()
				Object.keys(localStorage).forEach(Key=>Key.startsWith('U_')&&localStorage.removeItem(Key))
			})
		}
	// AutoGenUncertaintiesButton.addEventListeners:
		{const Element = gEBID('AutoGenUncertaintiesButton')
			Element.addEventListener('mouseenter', ()=>{
				gEBID('AutoGenExplanation').style.display='block'
				gEBID('AutoGenTitle').textContent=Element.textContent
				gEBID('AutoGenDescriptor').textContent="Fills any unfilled uncertainty input boxes but skips already-filled ones. It gives '0' for statistic numbers that are on or outside the best & worst thresholds. Otherwise, uncertainties will be automatically generated to fit the decimal places of each statistic number. A requirement is filling the best & worst thresholds, as well as statistical numbers (left input field in each cell)."
				gEBID('AutoGenRecommendation').textContent="Pre-fill with '0' any uncertainties of criteria scores from normalised indices with small ranges such as 1-5, because they will auto-generate very large normalised uncertainties which will show on the graph."


			},{passive:1})
			Element.addEventListener('mouseleave',()=>gEBID('AutoGenExplanation').style.display='none',{passive:1})
			Element.addEventListener('click',()=>{
				if(!UncertaintiesBox.checked)return
				const Alternatives=StatsTable.tBodies[0].rows.length,Criteria=WeightsTable.tHead.rows[0].cells.length-1
				for(let Criterion=0;++Criterion<=Criteria;){
					const tFootRows=StatsTable.tFoot.rows,BestInput=tFootRows[0].cells[Criterion].lastChild,WorstInput=tFootRows[1].cells[Criterion].lastChild
					,Best=Number(BestInput.value),Worst=Number(WorstInput.value)
					if(BestInput.value==''||WorstInput.value=='')continue
					// if((String(Best).length>0)&&(String(Worst).length>0))
						for(let Alternative=0;++Alternative<=Alternatives;){
							const Cell=StatsTable.rows[Alternative].cells[Criterion],Uncertainty=Cell.lastChild
							if(Uncertainty.value==''){
								const StringScore=Cell.firstChild.value,NumberScore=Number(StringScore)

								if(StringScore.length==0){}
								else if((NumberScore>=Best&&NumberScore>=Worst)||(NumberScore<=Best&&NumberScore<=Worst))
								{Uncertainty.value=0;localStorage.setItem(Uncertainty.id,0)}
								else{
									const DecFigs=StringScore.includes('.')?StringScore.split('.')[1].length:0
									,Gen=Uncertainty.value=10**-DecFigs;localStorage.setItem(Uncertainty.id,Gen)
								}
							}
						}
				}
				ReRank()
			})
		}
		// AutoGenerateBestAndWorstScores.addEventListeners:
			{const Element=gEBID('AutoGenerateBestAndWorstScores')
				Element.addEventListener('mouseenter',()=>{
					gEBID('AutoGenExplanation').style.display='block'
					gEBID('AutoGenTitle').textContent=Element.textContent
					gEBID('AutoGenDescriptor').textContent='When a criterion has all scores and uncertainties filled but its best and worst scores are empty, clicking this button fills the maximum score as the Best Threshold the minimum score as the Worst Threshold for the criteria.'
					gEBID('AutoGenRecommendation').textContent="This is recommended for criteria whose boundaries aren't as obvious as '0' and '100'. Make sure that higher score is better as well."

					const Criteria=WeightsTable.tHead.rows[0].cells.length-1
					for(let criterion=0;++criterion<=Criteria;){
						const Scores=Arr.from(dqSA('#StatsTable>tbody>tr>td:nth-child('+(criterion+1)+')>input:first-child')).map(Score=>Score=Score.value)
						,Best=gEBID('F_A0C'+criterion),Worst=gEBID('F_A1C'+criterion)
						if(Scores.every(Score=>Score.length>0)){
							const NumericScores=Scores.map(Number),Min=Math.min(...NumericScores),Max=Math.max(...NumericScores)
							Best.value.length==0&&(Best.placeholder=Max)
							Worst.value.length==0&&(Worst.placeholder=Min)
						}
					}
				},{passive:1})
				Element.addEventListener('mouseleave',()=>gEBID('AutoGenExplanation').style.display='none',{passive:1})
				Element.addEventListener('click',()=>{
					const Criteria=WeightsTable.tHead.rows[0].cells.length-1
					for(let Criterion=0;++Criterion<=Criteria;){
						const Scores=Arr.from(dqSA('#StatsTable>tbody>tr>td:nth-child('+(Criterion+1)+')>input:first-child')).map(Score=>Score=Score.value)
						,Best=gEBID('F_A0C'+Criterion),Worst=gEBID('F_A1C'+Criterion)
						if(Scores.every(Score=>Score.length>0)){
							const NumericScores=Scores.map(Number),Min=Math.min(...NumericScores),Max=Math.max(...NumericScores)
							if(Best.value.length==0){
								Best.value=Max
								Best.dispatchEvent(new Event('input'))
							}
							if(Worst.value.length==0){
								Worst.value=Min
								Worst.dispatchEvent(new Event('input'))
							}
						}
					}
				})
			}

	// DeleteWeightsButton.addEventListeners:
		{
			const Targets=['#Weights-Table input:not([readonly])','#Weights-Table>tfoot>tr:first-child>td:not(:first-child)',
				'#Weights-Table>tfoot>tr:last-child>td:not(:first-child)','#RanksTable>tbody td:not(:first-child)']
			,Element=gEBID('DeleteWeightsButton')

			Element.addEventListener('click',()=>{
				DeleteValues(dqSA(Targets[0]))
				if(WeightingMethodSelector.value=='AHP')DeleteTextContents(dqSA(Targets[1]))

				dqSA(Targets[2]).forEach(Cell=>DisplayNormalisedWeight(Cell,''))
				Delete1stAndLastChildren(dqSA(Targets[3]))
				BarChartContents.replaceChildren()
				Object.keys(localStorage).forEach(Key=>
					(Key.startsWith('N_')||Key.startsWith('D_'))&&localStorage.removeItem(Key)
				)
			})
		}
	// Export Bar Chart Buttons.addEventListeners:
		// gEBID('Export-PNG-Bar-Chart-Button').addEventListener('click',()=> Export_SVG_as_PNG(BarChart,'Bar Chart') )
		gEBID('Export-SVG-Bar-Chart-Button').addEventListener('click',()=>{
			// Export at the original fixed width regardless of the current window width.
			PlotSVG(1100)
			const ExportSVG=BarChart.cloneNode(true)
				,Rectangles=BarChart.querySelectorAll('.BarSegment,.CriterionItem rect')
				,ExportRectangles=ExportSVG.querySelectorAll('.BarSegment,.CriterionItem rect')
			Rectangles.forEach((Rectangle,Index)=>ExportRectangles[Index].setAttribute('fill',getComputedStyle(Rectangle).fill))

			// Restore the responsive chart before the browser next draws the page.
			PlotSVG()

			ExportSVG.querySelector('.HoverLabel').textContent=''
			ExportSVG.append(SVGElement('script',{},`
				{
					const SVG=document.currentScript.ownerSVGElement
						,HoverLabel=SVG.querySelector('.HoverLabel')
						,Interactive=Target=>Target.closest?.('.Interactive')
						,ShowLabel=Element=>{
							HoverLabel.textContent=Element?.dataset.hoverLabel??''
						}
						,ShowFocusedLabel=()=>ShowLabel(
							SVG.contains(document.activeElement)?document.activeElement:undefined
						)
					SVG.addEventListener('pointerover',Event=>{
						const Element=Interactive(Event.target)
						Element&&ShowLabel(Element)
					})
					SVG.addEventListener('pointerout',Event=>{
						const Element=Interactive(Event.target)
						if(!Element||Element.contains(Event.relatedTarget))return
						ShowFocusedLabel()
					})
					SVG.addEventListener('focusin',Event=>{
						const Element=Interactive(Event.target)
						Element&&ShowLabel(Element)
					})
					SVG.addEventListener('focusout',()=>setTimeout(ShowFocusedLabel))
					SVG.addEventListener('pointerdown',Event=>{
						const Element=Interactive(Event.target)
						if(!Element){
							document.activeElement?.blur()
							ShowLabel()
							return
						}
						Event.preventDefault()
						Element.focus()
						ShowLabel(Element)
					})
				}
			`))
			Download_SVG(ExportSVG,'Bar Chart')
		})
		// Restore and update the graph display settings.
		GraphPercentagesBox.checked=lS.getItem('GraphPercentagesBox')==1
		BarChartSortBox.checked=lS.getItem('BarChartSortBox')==1
		GraphPercentagesBox.addEventListener('input',()=>{
			lS.setItem('GraphPercentagesBox',Number(GraphPercentagesBox.checked))
			PlotSVG()
		},{passive:1})
		BarChartSortBox.addEventListener('input',()=>{
			lS.setItem('BarChartSortBox',Number(BarChartSortBox.checked))
			PlotSVG()
		},{passive:1})

		let BarChartResizeFrame=0
		window.addEventListener('resize',()=>{
			cancelAnimationFrame(BarChartResizeFrame)
			BarChartResizeFrame=requestAnimationFrame(()=>{
				BarChartResizeFrame=0
				PlotSVG()
			})
		},{passive:1})

	// UncertaintiesBox.addEventListeners:
		{const Elements=[gEBID('UncertaintiesLabel'),UncertaintiesBox],Targets=['[id^=S_]','#StatsTable tbody td:not(:first-child)','[id^=U_]'
		,'#NormalisedTable tbody td:not(:first-child)']
			Elements[0].addEventListener('click',ev=>{
				ev.preventDefault()
				Elements[1].click()
				Elements[0].blur()
				Elements[1].blur()
			})
			Elements[1].addEventListener('click', ()=>{
				const Alternatives=StatsTable.tBodies[0].rows.length,Criteria=WeightsTable.tHead.rows[0].cells.length-1
				,NormalisedTableRows=NormalisedTable.rows,RanksTableRows=RanksTable.rows
				if(Elements[1].checked){
					dqSA(Targets[1]).forEach(Cell=>{
						const CellIndex=Cell.cellIndex,RowIndex=Cell.parentNode.rowIndex
						Cell.append(' ± ',ScoreCloner('U',RowIndex,CellIndex))
						NormalisedTable.rows[RowIndex].cells[CellIndex].append(' ± ',U_textContent())
					})
					for(let Alternative=0;++Alternative<=Alternatives;){
						RanksTableRows[Alternative].cells[1].append(' ± ',U_textContent())
						RanksTableRows[Alternative].cells[2].append(' ± ',U_textContent())
						RanksTableRows[Alternative].cells[3].append(' ± ',U_textContent())
					}
				}else{
					dqSA(Targets[0]).forEach(Score=>{
						// Remove existing uncertainty nodes only when present.
						Score.nextSibling?.remove()
						Score.nextSibling?.remove()
					})
					// dqSA(Targets[3]).forEach(Cell=>{Cell.lastChild.remove();Cell.lastChild.remove()})
					for(let Alternative=0;++Alternative<=Alternatives;){
						for(let C=0;++C<=Criteria;){
							const Cell=NormalisedTableRows[Alternative].cells[C]

							while(Cell.childNodes.length>1)Cell.lastChild.remove()
						}

						for(let C=1;C<=3;++C){
							const Cell=RanksTableRows[Alternative].cells[C]

							while(Cell.childNodes.length>1)Cell.lastChild.remove()
						}
					}
				}
				ReRank()
			})
		}
	// Correlation graph event listeners:
		// Highlight any correlation cell and its mirrored twin cell when pressing on it and open up an interactive hoverable graph, which plots a best fit line compared to a labeled y=x line. Hovering or focusing/pressing on each point mentions its case study name and writes the two number scores. Inspired by https://composite-indicators.jrc.ec.europa.eu/explorer/indices-and-scoreboards.
		{
			let HoveredCorrelationCell,SelectedCorrelationCell

			const GetCorrelationCell=Target=>{
				const Cell=Target.closest?.('td[tabindex]')
				return Cell&&ScoresCorrelationsTable.contains(Cell)?Cell:undefined
			}
			,SetCorrelationPairClass=(Cell,ClassName,Add)=>{
				if(!Cell)return
				Cell.classList.toggle(ClassName,Add)
				if(Cell.dataset.x!=Cell.dataset.y)
					ScoresCorrelationsTable.rows[Cell.dataset.x].cells[Cell.dataset.y].classList.toggle(ClassName,Add)
			}
			,ShowFocusedCorrelation=()=>{
				const Cell=GetCorrelationCell(doc.activeElement)
				dqSA('#Scores\\ Correlations\\ Table .CorrelationFocus').forEach(Cell=>Cell.classList.remove('CorrelationFocus'))
				SetCorrelationPairClass(Cell,'CorrelationFocus',true)
				HoveredCorrelationCell||Cell?PlotCorrelationSVG(HoveredCorrelationCell||Cell):ClearCorrelationSVG()
			}
			ScoresCorrelationsTable.addEventListener('pointerover',ev=>{
				const Cell=GetCorrelationCell(ev.target)
				if(!Cell||Cell==HoveredCorrelationCell)return
				SetCorrelationPairClass(HoveredCorrelationCell,'CorrelationHover',false)
				HoveredCorrelationCell=Cell
				SetCorrelationPairClass(Cell,'CorrelationHover',true)
				PlotCorrelationSVG(Cell)
			},{passive:1})
			ScoresCorrelationsTable.addEventListener('pointerout',ev=>{
				const Cell=GetCorrelationCell(ev.target)
				if(!Cell||Cell.contains(ev.relatedTarget))return
				SetCorrelationPairClass(HoveredCorrelationCell,'CorrelationHover',false)
				HoveredCorrelationCell=undefined
				ShowFocusedCorrelation()
			},{passive:1})
			ScoresCorrelationsTable.addEventListener('focusin',()=>{
				SelectedCorrelationCell=GetCorrelationCell(doc.activeElement)
				ShowFocusedCorrelation()
			},{passive:1})
			ScoresCorrelationsTable.addEventListener('focusout',ev=>{
				// Keep the selected matrix cell while entering or using the correlation graph's full-screen view.
				if(
					CorrelationSVG.contains(ev.relatedTarget)
					||ev.relatedTarget==CorrelationFullScreenButton
					||doc.fullscreenElement==CorrelationSVG
				)return

				setTimeout(ShowFocusedCorrelation)
			},{passive:1})
			CorrelationFullScreenButton.addEventListener('pointerdown',()=>{
				SelectedCorrelationCell=GetCorrelationCell(doc.activeElement)??SelectedCorrelationCell
			},{passive:1})
			doc.addEventListener('fullscreenchange',()=>{
				if(
					SelectedCorrelationCell
					&&(doc.fullscreenElement==CorrelationSVG||!doc.fullscreenElement)
				)
					SelectedCorrelationCell.focus({preventScroll:true})
			})
			doc.addEventListener('keydown',ev=>{
				if(ev.key!='Escape')return
				doc.activeElement.blur()
				SetCorrelationPairClass(HoveredCorrelationCell,'CorrelationHover',false)
				HoveredCorrelationCell=undefined
				ShowFocusedCorrelation()
			})
			CorrelationSVG.addEventListener('pointerdown',ev=>{
				// Clear point focus when pressing inside the graph but outside its points.
				if(ev.target.closest?.('circle'))return

				const Point=CorrelationSVGContents.querySelector('.PointFocus')

				Point?.classList.remove('PointFocus')
				Point?.blur()
				CorrelationSVGContents.querySelectorAll('.SelectedPointDetail').forEach(Element=>Element.remove())
				ClearCorrelationPoint()
			})
			ExportSVGGraphButton.addEventListener('click',()=>{
				const ExportSVG=CorrelationSVG.cloneNode(true)
				,ExportContents=ExportSVG.querySelector('#CorrelationSVGContents')
				ExportContents.querySelector('.PointFocus')?.classList.remove('PointFocus')
				ExportSVG.querySelector('#CorrelationHoverLabel').textContent=''
				ExportSVG.querySelectorAll('.PointGuide,.PointValue').forEach(Element=>Element.style.visibility='hidden')
				ExportSVG.append(SVGElement('script',{},`
					{
						const SVG=document.currentScript.ownerSVGElement
						,Contents=SVG.querySelector('#CorrelationSVGContents')
						,HoverLabel=SVG.querySelector('#CorrelationHoverLabel')
						,XGuide=SVG.querySelector('#CorrelationXGuide')
						,YGuide=SVG.querySelector('#CorrelationYGuide')
						,XValue=SVG.querySelector('#CorrelationXValue')
						,YValue=SVG.querySelector('#CorrelationYValue')
						,ShowPoint=Circle=>{
							const X=Circle.getAttribute('cx'),Y=Circle.getAttribute('cy')
							HoverLabel.textContent=Circle.dataset.name
							XGuide.setAttribute('x1',X)
							XGuide.setAttribute('y1',Y)
							XGuide.setAttribute('x2',X)
							XGuide.setAttribute('y2',455)
							YGuide.setAttribute('x1',45)
							YGuide.setAttribute('y1',Y)
							YGuide.setAttribute('x2',X)
							YGuide.setAttribute('y2',Y)
							XValue.setAttribute('x',X)
							XValue.textContent=\`${Circle.dataset.xValue} (${Circle.dataset.rawX})\`
							YValue.setAttribute('y',Number(Y)-5)
							YValue.textContent=\`${Circle.dataset.yValue} (${Circle.dataset.rawY})\`
							XGuide.style.visibility=YGuide.style.visibility='visible'
							XValue.style.visibility=YValue.style.visibility='visible'
						}
						,ClearPoint=()=>{
							HoverLabel.textContent=''
							XGuide.style.visibility=YGuide.style.visibility='hidden'
							XValue.style.visibility=YValue.style.visibility='hidden'
						}
						,FocusedPoint=()=>Contents.querySelector('circle:focus')
						,Point=Target=>Target.closest?.('circle')
						,ShowFocusedPoint=()=>{
							const Circle=FocusedPoint()
							Circle?ShowPoint(Circle):ClearPoint()
						}
						Contents.addEventListener('pointerover',Event=>{
							const Circle=Point(Event.target)
							Circle&&ShowPoint(Circle)
						})
						Contents.addEventListener('pointerout',Event=>{
							const Circle=Point(Event.target)
							if(!Circle||Circle.contains(Event.relatedTarget))return
							ShowFocusedPoint()
						})
						Contents.addEventListener('focusin',Event=>{
							const Circle=Point(Event.target)
							Circle&&ShowPoint(Circle)
						})
						Contents.addEventListener('focusout',()=>setTimeout(ShowFocusedPoint))
						Contents.addEventListener('pointerdown',Event=>{
							const Circle=Point(Event.target)
							if(!Circle)return
							Event.preventDefault()
							Circle.focus()
							ShowPoint(Circle)
						})
						SVG.addEventListener('pointerdown',Event=>{
							if(Point(Event.target))return
							FocusedPoint()?.blur()
							ClearPoint()
						})
					}
				`))
				Download_SVG(ExportSVG,'Criteria Correlation Graph')
			})
		}
	// Correlation-function-checkbox.addEventListener:
		{const SelectedCorrelationFunction=gEBID('Selected_correlation_function')
		,CorrelationFunctionLabel=gEBID('CorrelationFunctionLabel')
		const ShowCorrelationFunction=()=>{
			const Symbol=CorrelationFunctionCheckbox.checked?' ρ ':' r '
			SelectedCorrelationFunction.textContent=CorrelationFunctionCheckbox.checked?"Spearman's ρ":"Pearson's r"
			Arr.from(gEBCN('Correlation-Symbol')).forEach(Span=>Span.textContent=Symbol)
		}
		// Preserve the focused matrix cell when selecting the correlation function by mouse or touch.
		CorrelationFunctionLabel.addEventListener('pointerdown',ev=>ev.preventDefault())
		CorrelationFunctionLabel.addEventListener('click',ev=>{
			ev.preventDefault()
			CorrelationFunctionCheckbox.checked=!CorrelationFunctionCheckbox.checked
			CorrelationFunctionCheckbox.dispatchEvent(new Ev('input'))
		})
		CorrelationFunctionCheckbox.addEventListener('pointerdown',ev=>ev.preventDefault())
		// Preserve focused graph elements while exporting, changing correlation function or entering full screen.
		const KeepCorrelationFocus=[
			CorrelationSVG
			,ExportSVGGraphButton
			// ,ExportCorrelationPNGButton
			,CorrelationFullScreenButton
			,CorrelationFunctionCheckbox
			,CorrelationFunctionLabel
		]
		ExportSVGGraphButton.addEventListener('pointerdown',ev=>ev.preventDefault())
		// ExportCorrelationPNGButton.addEventListener('pointerdown',ev=>ev.preventDefault())
		CorrelationFullScreenButton.addEventListener('pointerdown',ev=>ev.preventDefault())
		BarChartFullScreenButton.addEventListener('pointerdown',ev=>ev.preventDefault())
		doc.addEventListener('pointerdown',ev=>{
			if(
				ScoresCorrelationsTable.contains(ev.target)
				||KeepCorrelationFocus.some(Element=>Element==ev.target||Element.contains(ev.target))
			)return
			const Point=CorrelationSVGContents.querySelector('.PointFocus')
			Point?.classList.remove('PointFocus')
			ScoresCorrelationsTable.contains(doc.activeElement)&&doc.activeElement.blur()
			dqSA('#Scores\\ Correlations\\ Table .CorrelationFocus').forEach(Cell=>Cell.classList.remove('CorrelationFocus'))
			ClearCorrelationSVG()
		})
		CorrelationFunctionCheckbox.addEventListener('input',()=>{
			ShowCorrelationFunction()
			// Redraw the currently selected correlation graph with the new function.
			const Cell=ScoresCorrelationsTable.contains(doc.activeElement)
				?doc.activeElement
				:ScoresCorrelationsTable.querySelector('.CorrelationFocus')
			Cell&&PlotCorrelationSVG(Cell)
			PlotComparisonSVG()
		},{passive:1})
		ShowCorrelationFunction()
		}
	// CorrelationBoundaries.addEventListeners:
		{
			LowModerateBoundary.value=lS.getItem('LowModerateBoundary')??LowModerateBoundary.defaultValue
			ModerateHighBoundary.value=lS.getItem('ModerateHighBoundary')??ModerateHighBoundary.defaultValue
			LowModerateBoundary.addEventListener('input',()=>{
				if(!LowModerateBoundary.validity.valid)return
				if(Number(LowModerateBoundary.value)>=Number(ModerateHighBoundary.value)){
					ModerateHighBoundary.value=Math.min(Number(LowModerateBoundary.value)+.01,.99).toFixed(2)
					lS.setItem('ModerateHighBoundary',ModerateHighBoundary.value)
				}
				lS.setItem('LowModerateBoundary',LowModerateBoundary.value)
				Ranking()
			},{passive:1})
			ModerateHighBoundary.addEventListener('input',()=>{
				if(!ModerateHighBoundary.validity.valid)return
				if(Number(ModerateHighBoundary.value)<=Number(LowModerateBoundary.value)){
					LowModerateBoundary.value=Math.max(Number(ModerateHighBoundary.value)-.01,.01).toFixed(2)
					lS.setItem('LowModerateBoundary',LowModerateBoundary.value)
				}
				lS.setItem('ModerateHighBoundary',ModerateHighBoundary.value)
				Ranking()
			},{passive:1})
			LowModerateBoundary.addEventListener('change',()=>{
				LowModerateBoundary.value=Math.min(Math.max(Number(LowModerateBoundary.value),.01),Number(ModerateHighBoundary.value)-.01).toFixed(2)
				LowModerateBoundary.dispatchEvent(new Ev('input'))
			})
			ModerateHighBoundary.addEventListener('change',()=>{
				ModerateHighBoundary.value=Math.max(Math.min(Number(ModerateHighBoundary.value),.99),Number(LowModerateBoundary.value)+.01).toFixed(2)
				ModerateHighBoundary.dispatchEvent(new Ev('input'))
			})
			RestCorrelationBoundaries.addEventListener('click',()=>{
				LowModerateBoundary.value=LowModerateBoundary.defaultValue
				ModerateHighBoundary.value=ModerateHighBoundary.defaultValue
				lS.removeItem('LowModerateBoundary');lS.removeItem('ModerateHighBoundary')
				Ranking()
			})
		}
	// ShowWorkingBox.addEventListeners:
		CorrelationFunctionCheckbox.addEventListener('input',Ranking,{passive:1})
		{const Elements=[gEBID('ShowWorkingLabel'),gEBID('ShowWorkingBox')]
			Elements[0].addEventListener('click',ev=>{
				ev.preventDefault()
				Elements[1].click()
				Elements[0].blur()
				Elements[1].blur()
			})
			Elements[1].addEventListener('click',()=>{gEBID('Working').style=Elements[1].checked?'display: block':'display: none';HideFlowCols()})
		}
	// WeightingMethodSelector.addEventListeners:
		{
			let PreviousWeightingMethod=WeightingMethodSelector.value

			const WeightingMethodInput=ev=>{
				// Ignore change events caused only by the custom dropdown losing focus.
				if(ev.target.value==PreviousWeightingMethod)return
				PreviousWeightingMethod=ev.target.value

			const Criteria=WeightsTable.tHead.rows[0].cells.length-1
			// Label both dimensions only for the AHP pairwise criteria matrix.
			WeightsTable.rows[0].cells[0].replaceChildren(
				...(ev.target.value=='AHP'?['\\ Criteria',Create('br'),'Criteria']:['Criteria'])
			)
			Object.keys(localStorage).forEach(Key=>(Key.startsWith('N_')||Key.startsWith('D_'))&&localStorage.removeItem(Key))
				switch(ev.target.value){
					case 'AHP':
						// Rebuild the AHP matrix without retaining rows from the previous dataset.
						WeightsTable.tBodies[0].replaceChildren()
						for(let CriteriaIndex=0;++CriteriaIndex<=Criteria;)InsertAPHtBodyRow(CriteriaIndex)
					break;case 'STD_EV':
					case 'Entropy':
						WeightsTable.tBodies[0].replaceChildren()
						Arr.from(dqSA('#Weights-Table>tfoot>tr:first-child>td:not(:first-child)')).forEach(Cell=>Cell.replaceChildren())
					break;default:/*'-Manual-'*/
						// ev.target.value='-Manual-'
						WeightsTable.tBodies[0].replaceChildren()
				}
				CriteriaSlider.dispatchEvent(new Ev('input'))
				HideFlowCols()
				Weighting()
				PlotSVG()
			}
			,Options=WeightingMethodSelector.nextElementSibling.children
			,WeightingMethodName=gEBID('WeightingMethodName'),WeightingMethodDescriptor=gEBID('WeightingMethodDescriptor')
			,WeightingRecommendation=gEBID('WeightingRecommendation')

			WeightingMethodSelector.addEventListener('change',WeightingMethodInput,{passive:1})
			WeightingMethodSelector.addEventListener('blur',()=>WeightingExplanation.style.display='none',{passive:1})

			for(let L=Options.length;--L>=0;) Options[L].addEventListener('mouseleave',()=>{ WeightingExplanation.style.display='none' },{passive:1})

			gEBID('-All Equal-').addEventListener('mouseenter',()=>{
				WeightingExplanation.style.display='inline-block'
				WeightingMethodName.textContent='Equal Weights (-All Equal-)'
				WeightingMethodDescriptor.textContent='Assigns an equal weight for each criterion.'
				WeightingRecommendation.textContent="For a quick calculation when getting started, when you equally value all criteria or simply when you aren't sure which criteria to value more than others. It's a good baseline."
			},{passive:1})
			gEBID('-Manual-').addEventListener('mouseenter',()=>{
				WeightingExplanation.style.display='inline-block'
				WeightingMethodName.textContent='Manual Weights (-Manual-)'
				WeightingMethodDescriptor.textContent='Manually assign weights.'
				WeightingRecommendation.textContent='This is the default weighting method for most cases. It is recommended when you understand which criteria should be valued more. For example, high uncertainty criteria should typically be assigned low weight, but this may be subjective.'
			},{passive:1})
			gEBID('AHP').addEventListener('mouseenter',()=>{
				WeightingExplanation.style.display='inline-block'

				WeightingMethodName.textContent='Analytic Hierarchy Process (AHP)'
				WeightingMethodDescriptor.textContent="Generates weights based on pairwise comparison. The ratio in each cell represents how much its column's criterion matters more than its row's criterion."
				WeightingRecommendation.textContent='Typically not recommended, as it is purposefully mathematically inconsistent and complicated compared with manual weights. It is used to test the inconsistencies of human preferences.'
			},{passive:1})
			gEBID('STD_EV').addEventListener('mouseenter',()=>{
				WeightingExplanation.style.display='inline-block'
				WeightingMethodName.textContent='Standard Deviation (STD_EV)'
				WeightingMethodDescriptor.textContent='The weight of each criterion will be the standard deviation of its scores. Automatically generates weights based on scores (requires inserting scores first, to generate weights).'
				WeightingRecommendation.textContent="Where the importance of deviation from the average in scores is prioritised. Note that the magnitude of stats/specs changes the STD_EV weights, e.g. 0-1 or 0-100%."
			},{passive:1})
			gEBID('Entropy').addEventListener('mouseenter',()=>{
				WeightingExplanation.style.display='inline-block'
				WeightingMethodName.textContent='Entropy'
				WeightingMethodDescriptor.textContent="The weight of each criterion will be generated from the 'Entropy' custom method that correlates with the standard deviation method. Automatically generates weights based on scores (requires inserting scores first, to generate weights)."
				WeightingRecommendation.textContent="Typically not recommended, as it is complicated compared to standard deviation. By Entropy's nature of using logarithms in its calculations, it doesn't work with scores of 0. Note that the magnitude of stats/specs changes the Entropy weights, e.g. 0-1 or 0-100%."
			},{passive:1})
		}

	// Highlight corresponding rows in both ranking tables.
		{
			const RanksTableLayout=gEBID('RanksTableLayout')
			RanksTableLayout.addEventListener('pointerover',ev=>{
				const Row=ev.target.closest('tbody tr')
				if(!Row)return
				RanksTable.tBodies[0].rows[Row.sectionRowIndex]?.classList.add('MatchingRowHover')
				ComparisonIndexTable.tBodies[0].rows[Row.sectionRowIndex]?.classList.add('MatchingRowHover')
			},{passive:1})
			RanksTableLayout.addEventListener('pointerout',ev=>{
				const Row=ev.target.closest('tbody tr')
				if(!Row||Row.contains(ev.relatedTarget))return
				RanksTable.tBodies[0].rows[Row.sectionRowIndex]?.classList.remove('MatchingRowHover')
				ComparisonIndexTable.tBodies[0].rows[Row.sectionRowIndex]?.classList.remove('MatchingRowHover')
			},{passive:1})
		}

	// Comparison index controls event listeners:
		doc.addEventListener('pointerdown',ev=>{
			const SVG=gEBID('ComparisonSVG')
			if(SVG.contains(ev.target))return
			const Point=gEBID('ComparisonSVGContents').querySelector('.PointFocus')
			Point?.classList.remove('PointFocus')
			Point?.blur()
			gEBID('ComparisonHoverLabel').textContent=''
			dqSA('#ComparisonSVG .PointGuide,#ComparisonSVG .PointValue').forEach(Element=>
				Element.style.visibility='hidden'
			)
		})
		gEBID('Export-SVG-Comparison-Graph-Button').addEventListener('click',()=>{
			const ExportSVG=ComparisonIndexBox.checked&&gEBID('ComparisonSVG').cloneNode(true)
			if(!ExportSVG)return
			const ExportContents=ExportSVG.querySelector('#ComparisonSVGContents')
			ExportContents.querySelector('.PointFocus')?.classList.remove('PointFocus')
			ExportSVG.querySelector('#ComparisonHoverLabel').textContent=''
			ExportSVG.querySelectorAll('.PointGuide,.PointValue').forEach(Element=>Element.style.visibility='hidden')
			ExportSVG.append(SVGElement('script',{},`
				{
					const SVG=document.currentScript.ownerSVGElement
						,Contents=SVG.querySelector('#ComparisonSVGContents')
						,HoverLabel=SVG.querySelector('#ComparisonHoverLabel')
						,XGuide=SVG.querySelector('#ComparisonXGuide')
						,YGuide=SVG.querySelector('#ComparisonYGuide')
						,XValue=SVG.querySelector('#ComparisonXValue')
						,YValue=SVG.querySelector('#ComparisonYValue')
						,ShowPoint=Circle=>{
							const X=Circle.getAttribute('cx'),Y=Circle.getAttribute('cy')
							HoverLabel.textContent=Circle.dataset.name
							XGuide.setAttribute('x1',X)
							XGuide.setAttribute('y1',Y)
							XGuide.setAttribute('x2',X)
							XGuide.setAttribute('y2',455)
							YGuide.setAttribute('x1',45)
							YGuide.setAttribute('y1',Y)
							YGuide.setAttribute('x2',X)
							YGuide.setAttribute('y2',Y)
							XValue.setAttribute('x',X)
							XValue.textContent=\`\${Circle.dataset.xValue} (\${Circle.dataset.current})\`
							YValue.setAttribute('y',Number(Y)-5)
							YValue.textContent=\`\${Circle.dataset.yValue} (\${Circle.dataset.comparison})\`
							XGuide.style.visibility=YGuide.style.visibility='visible'
							XValue.style.visibility=YValue.style.visibility='visible'
						}
						,ClearPoint=()=>{
							HoverLabel.textContent=''
							XGuide.style.visibility=YGuide.style.visibility='hidden'
							XValue.style.visibility=YValue.style.visibility='hidden'
						}
						,FocusedPoint=()=>Contents.querySelector('circle:focus')
						,Point=Target=>Target.closest?.('circle')
						,ShowFocusedPoint=()=>{
							const Circle=FocusedPoint()
							Circle?ShowPoint(Circle):ClearPoint()
						}
					Contents.addEventListener('pointerover',Event=>{
						const Circle=Point(Event.target)
						Circle&&ShowPoint(Circle)
					})
					Contents.addEventListener('pointerout',Event=>{
						const Circle=Point(Event.target)
						if(!Circle||Circle.contains(Event.relatedTarget))return
						ShowFocusedPoint()
					})
					Contents.addEventListener('focusin',Event=>{
						const Circle=Point(Event.target)
						Circle&&ShowPoint(Circle)
					})
					Contents.addEventListener('focusout',()=>setTimeout(ShowFocusedPoint))
					Contents.addEventListener('pointerdown',Event=>{
						const Circle=Point(Event.target)
						if(!Circle)return
						Event.preventDefault()
						Circle.focus()
						ShowPoint(Circle)
					})
					SVG.addEventListener('pointerdown',Event=>{
						if(Point(Event.target))return
						FocusedPoint()?.blur()
						ClearPoint()
					})
				}
			`))
			Download_SVG(ExportSVG,'Comparison Index Graph')
		})
		ComparisonIndexTitle.addEventListener('input',ev=>{
			IDInput(ev)
			PlotComparisonSVG()
			PlotSVG()
		},{passive:1})
		TitleInput.addEventListener('input',PlotComparisonSVG,{passive:1})
		GetLocalStorageByID(ComparisonIndexTitle)
		ComparisonIndexBox.addEventListener('input',()=>{
			ComparisonIndexBox.checked?UpdateComparisonIndex():PlotSVG()
		},{passive:1})

	// Ranking method controls event listeners:
				{const Targets='#RanksTable>tbody td:not(:first-child)'
			RankingMethodSelector.addEventListener('change',()=>{
				lS.setItem(RankingMethodSelector.id,RankingMethodSelector.value)
				Delete1stAndLastChildren(dqSA(Targets));HideFlowCols();Ranking()
			},{passive:1})
			ScoresNormalisationBox.addEventListener('input',()=>{
				lS.setItem(ScoresNormalisationBox.id,Number(ScoresNormalisationBox.checked))
				HideFlowCols()
				Ranking()
			},{passive:1})
		}
	// Demos.addEventListeners:
		{
			Demos.addEventListener('change',()=>{
				if(Demos.value!=Demos.placeholder){
					let LS=''
					switch(Demos.value){
						case '2026 Water Supply Vulnerabilities Index (WSVI)':LS={"ComparisonScore_A12":"9.1","ModerateHighBoundary":"0.6","S_A6C4":"27","S_A10C2":"4","S_A1C7":"4","U_A8C5":"0.05","S_A12C3":"4","S_A11C7":"10","A_20":"Shanghai, China","U_A15C3":"0","S_A16C5":"0.24","A_18":"Riyadh, Saudi Arabia","ComparisonScore_A21":"7.3","U_A14C2":"0","ScoresNormalisationBox":"0","U_A13C7":"0.1","U_A18C2":"0","U_A23C5":"0.07","S_A3C3":"4","U_A6C4":"1","U_A19C1":"143","U_A19C3":"0","S_A4C7":"26","S_A6C5":"0.53","S_A22C2":"4","U_A12C5":"0.02","N_6":"3","ComparisonScore_A8":"6.5","S_A16C3":"5","F_A1C4":"6","U_A11C3":"0","U_A4C7":"1","U_A15C4":"1","A_14":"Manchester, England","U_A15C6":"0","U_A23C1":"326","S_A22C5":"0.53","S_A8C2":"5","F_A0C1":"720","UncertaintiesBox":"1","S_A5C6":"100","S_A6C2":"5","U_A13C3":"0","S_A11C2":"4","U_A24C3":"0","S_A12C2":"4","U_A13C4":"1","S_A2C6":"27","ComparisonScore_A4":"9.5","F_A0C4":"57","U_A13C1":"49","F_A1C1":"53","U_A5C5":"0.05","S_A1C5":"0.32","U_A8C2":"0","S_A22C1":"720","N_4":"1","ComparisonScore_A20":"6.5","U_A12C7":"0.1","S_A1C6":"100","S_A4C6":"100","U_A1C4":"1","S_A5C3":"3","S_A18C5":"0.32","S_A24C1":"597","F_A0C7":"4","S_A9C4":"36","S_A1C4":"37","U_A13C2":"0","S_A5C5":"0.57","S_A21C6":"100","S_A23C4":"36","S_A3C2":"4","S_A6C6":"41","S_A10C3":"3","S_A2C5":"0.27","A_3":"Berlin, Germany","U_A9C4":"1","S_A3C4":"21","U_A22C2":"0","S_A23C6":"82","U_A8C4":"1","ComparisonScore_A14":"9.3","S_A12C6":"85","S_A19C3":"5","U_A14C4":"1","U_A20C5":"0.05","U_A9C2":"0","S_A13C2":"4","F_A1C7":"40","U_A19C6":"12","S_A23C5":"0.50","U_A1C3":"0","S_A14C5":"0.52","U_A13C6":"4","A_17":"Paris, France","S_A23C1":"371","S_A6C7":"8.8","S_A9C1":"58","S_A21C1":"406","S_A20C7":"17.6","F_A1C3":"5","S_A17C7":"6","S_A21C7":"5","S_A6C3":"2","S_A17C1":"294","S_A8C4":"10","S_A21C5":"0.51","S_A15C1":"372","S_A9C3":"3","S_A7C4":"11","U_A12C2":"0","S_A8C7":"5.3","A_1":"Amsterdam, Holland","ComparisonScore_A3":"10.6","ComparisonScore_A10":"6.3","ComparisonIndexTitle":"2016 Arcadis Resiliency","S_A21C3":"1","A_8":"Dubai, UAE","U_A18C1":"43","ComparisonScore_A1":"12.6","U_A9C3":"0","CriteriaNum":"7","S_A2C4":"13","U_A22C7":"0.01","S_A4C2":"2","A_6":"Dallas, Texas","U_A11C6":"0","A_2":"Bahrain","ComparisonScore_A9":"5.3","U_A10C1":"273","S_A12C1":"402","A_24":"Washington DC","U_A4C4":"1","S_A22C3":"2","U_A7C2":"0","S_A4C1":"199","S_A23C7":"10","A_4":"Brussels, Belgium","S_A15C5":"0.68","S_A13C6":"22","S_A10C4":"34","U_A7C7":"1","S_A14C6":"82","U_A8C1":"15","S_A2C7":"24","U_A18C3":"0","U_A11C5":"0.00","U_A16C3":"0","A_19":"Rome, Italy","A_5":"Copenhagen, Denmark","S_A19C7":"27.8","U_A23C2":"0","U_A20C6":"0","S_A20C6":"0","S_A15C3":"4","U_A17C2":"0","S_A14C3":"2","ShowWorkingBox":"1","U_A12C1":"263","U_A16C5":"0.00","S_A7C3":"5","U_A1C7":"1","S_A9C6":"82","U_A1C2":"0","Ranking Method Selector":"WSM","A_16":"Mexico City, Mexico","F_A0C5":"0.68","U_A5C6":"0","U_A15C2":"0","U_A5C7":"0.01","AlternativesNum":"24","U_A13C5":"0.05","C_3":"Water Stress\n(1-5)","U_A2C7":"1","U_A10C3":"0","S_A12C5":"0.34","S_A4C5":"0.26","U_A19C7":"0.1","U_A3C7":"1","U_A24C2":"0","S_A4C4":"13","S_A14C4":"32","S_A8C5":"0.46","S_A17C5":"0.52","U_A4C3":"0","S_A11C5":"0.33","ComparisonScore_A24":"7.8","U_A21C6":"0","F_A1C2":"5","S_A17C3":"3","U_A22C4":"1","U_A2C6":"0","U_A2C2":"0","A_9":"Hong Kong","U_A10C4":"1","A_22":"Taipei, Taiwan","S_A6C1":"505","U_A4C1":"181","ComparisonScore_A6":"6.1","S_A9C7":"32.5","ComparisonScore_A16":"7.6","U_A10C5":"0.05","ComparisonScore_A15":"7.9","U_A10C6":"5","S_A9C5":"0.43","S_A19C4":"15","S_A11C6":"0","S_A19C2":"3","S_A16C7":"40","S_A13C1":"217","S_A16C2":"4","U_A20C7":"0.1","S_A18C6":"0","U_A6C6":"0","U_A8C6":"0","S_A3C5":"0.55","U_A17C5":"0.05","S_A13C3":"5","U_A18C5":"0.01","U_A24C5":"0.01","S_A7C2":"4","S_A24C4":"34","U_A1C6":"0","S_A10C6":"33","C_1":"Affordability (10³ m³/Capita·Year)","U_A3C1":"129","S_A23C3":"1","U_A17C4":"1","U_A8C3":"0","U_A24C7":"1","S_A7C6":"53","U_A7C5":"0.00","LowModerateBoundary":"0.3","U_A21C7":"1","S_A2C2":"3","U_A23C4":"1","S_A22C4":"57","U_A12C3":"0","F_A1C5":"0.24","N_5":"2","S_A3C6":"100","S_A23C2":"2","U_A11C2":"0","A_23":"Toronto, Canada  ","U_A23C6":"0","U_A6C5":"0.01","S_A14C2":"2","U_A18C6":"0","U_A3C3":"0","S_A11C1":"88","U_A21C1":"53","U_A17C1":"227","U_A22C1":"632","Title":"2026 Water Supply Vulnerabilities Index (WSVI)","GraphPercentagesBox":"1","U_A5C4":"1","U_A3C2":"0","S_A19C6":"70","U_A24C4":"1","U_A19C5":"0.05","S_A14C7":"24.4","S_A7C1":"197","U_A6C3":"0","U_A7C4":"1","U_A5C3":"0","U_A9C7":"0.1","S_A20C5":"0.36","U_A18C4":"1","S_A1C2":"4","U_A5C2":"0","U_A3C4":"1","A_21":"Singapore","S_A18C4":"6","ComparisonScore_A19":"6.4","S_A8C3":"5","U_A5C1":"185","S_A2C1":"125","U_A16C7":"1","S_A10C7":"16.87","S_A3C7":"5","S_A5C1":"189","S_A18C7":"30","U_A17C6":"0","U_A24C1":"524","U_A18C7":"1","U_A19C4":"1","S_A3C1":"131","S_A20C3":"5","C_2":"Flood Risk\n(1-5)","ComparisonScore_A7":"6.4","S_A15C2":"4","S_A16C1":"53","U_A20C2":"0","A_12":"London, England","S_A11C3":"5","S_A5C2":"1","S_A24C2":"2","U_A2C4":"1","S_A17C2":"4","U_A4C2":"0","U_A20C4":"1","S_A8C1":"148","U_A4C5":"0.01","U_A4C6":"0","ComparisonScore_A18":"4.6","N_3":"3","U_A9C5":"0.02","U_A23C7":"1","C_5":"Source Water Quality (0-1)","U_A14C3":"0","A_10":"Houston, Texas","U_A16C2":"0","S_A7C5":"0.25","S_A15C7":"10","S_A15C6":"82","N_2":"3","A_7":"Doha, Qatar","S_A17C6":"12","ComparisonScore_A13":"3.4","U_A6C7":"0.1","U_A7C3":"0","S_A15C4":"13","U_A23C3":"0","S_A11C4":"12","U_A15C7":"1","U_A14C1":"310","U_A14C6":"0","S_A8C6":"0","N_7":"1","C_7":"Water Loss (%)","S_A10C5":"0.61","U_A21C2":"0","S_A10C1":"408","S_A7C7":"26","S_A24C3":"2","BarChartSortBox":"1","U_A20C3":"0","Description":"PhD Thesis: https://doi.org/10.48730/hkkd-bb17\nDataset: https://doi.org/10.5281/zenodo.24536602\n2016 Arcadis Comparison Index: https://www.oieau.fr/eaudoc/system/files/33715.pdf","U_A15C1":"326","U_A16C6":"0","U_A10C7":"0.01","Weighting Method Selector":"-Manual-","U_A22C3":"0","U_A2C3":"0","S_A20C1":"221","F_A0C2":"1","S_A5C4":"42","S_A4C3":"5","U_A16C1":"34","U_A19C2":"0","U_A6C2":"0","S_A12C7":"26.7","S_A24C6":"29","C_6":"Tap Water Quality (%)","S_A1C1":"633","U_A10C2":"0","A_15":"Melbourne, Australia","U_A7C6":"12","U_A9C6":"0","S_A18C2":"2","S_A20C4":"46","U_A17C3":"0","ComparisonScore_A23":"9.4","S_A12C4":"31","U_A11C4":"1","U_A12C6":"0","S_A17C4":"30","S_A21C2":"4","F_A1C6":"0","U_A8C7":"0.1","F_A0C3":"1","S_A16C4":"8","U_A24C6":"0","S_A18C3":"5","S_A21C4":"29","C_4":"Soil Moisture Content (%)","S_A22C6":"92","U_A3C6":"0","U_A15C5":"0.05","U_A9C1":"1","U_A1C5":"0.07","N_1":"1","U_A22C6":"5","A_11":"Kuwait City, Kuwait","U_A7C1":"40","ComparisonScore_A17":"8.2","U_A11C1":"16","S_A24C5":"0.60","U_A17C7":"1","U_A22C5":"0.05","S_A1C3":"1","U_A3C5":"0.00","F_A0C6":"100","U_A20C1":"194","U_A21C4":"1","S_A2C3":"5","S_A24C7":"25","S_A19C5":"0.50","U_A12C4":"1","U_A21C3":"0","A_13":"Los Angeles, California","U_A16C4":"1","U_A21C5":"0.05","S_A18C1":"142","S_A5C7":"7.22","U_A11C7":"1","S_A19C1":"146","S_A16C6":"0","ComparisonScore_A5":"11.4","S_A13C5":"0.55","ComparisonIndexBox":"1","U_A14C7":"0.1","U_A14C5":"0.07","S_A14C1":"353","S_A13C7":"9.9","S_A22C7":"17.73","U_A1C1":"555","U_A2C1":"49","S_A20C2":"5","U_A6C1":"443","S_A13C4":"15","U_A2C5":"0.01","S_A9C2":"5"}
						break;case '2026 WSVI - Source Water Quality sub-index':LS={"S_A6C4":"7.5","S_A10C2":"3","U_A8C5":"1","S_A12C3":"4","A_20":"Shanghai, China","U_A15C3":"0","S_A16C5":"1.6","A_18":"Riyadh, Saudi Arabia","U_A14C2":"0","U_A18C2":"0","U_A23C5":"1","S_A3C3":"3","U_A6C4":"0.1","U_A19C1":"0","U_A19C3":"0","S_A6C5":"0.7","S_A22C2":"4","U_A12C5":"0","N_6":"2","S_A16C3":"3","F_A1C4":"5","U_A11C3":"0","U_A15C4":"1","A_14":"Manchester, England","U_A23C1":"0","U_A15C6":"0.01","S_A22C5":"1.1","S_A8C2":"3","F_A0C1":"0","S_A5C6":"0.24","S_A6C2":"4","U_A13C3":"0","S_A11C2":"4","U_A24C3":"0","S_A12C2":"4","U_A13C4":"1","S_A2C6":"0.35","F_A0C4":"10.5","U_A13C1":"0","F_A1C1":"4","U_A5C5":"0.1","S_A1C5":"3","U_A8C2":"0","S_A22C1":"1","N_4":"3","S_A1C6":"0.38","S_A4C6":"0.55","U_A1C4":"1","S_A5C3":"3","S_A18C5":"0.8","S_A24C1":"0","S_A9C4":"5","S_A1C4":"7","U_A13C2":"0","S_A5C5":"1.3","S_A21C6":"0.2","S_A23C4":"9","S_A3C2":"4","S_A6C6":"0.18","S_A10C3":"2","A_3":"Berlin, Germany","S_A2C5":"0.75","U_A9C4":"0","S_A3C4":"10.5","S_A23C6":"0.19","U_A22C2":"0","U_A8C4":"0","S_A12C6":"0.6","S_A19C3":"3","U_A14C4":"1","U_A20C5":"0.1","U_A9C2":"0","S_A13C2":"3","U_A19C6":"0.01","S_A23C5":"1","U_A1C3":"0","S_A14C5":"3","U_A13C6":"0.1","A_17":"Paris, France","S_A23C1":"4","S_A9C1":"2","F_A1C3":"4","S_A21C1":"2","S_A6C3":"3","S_A17C1":"3","S_A8C4":"5","S_A21C5":"0.6","S_A15C1":"1","S_A9C3":"2","S_A7C4":"5","U_A12C2":"0","A_1":"Amsterdam, Holland","S_A21C3":"2","A_8":"Dubai, UAE","U_A18C1":"0","U_A9C3":"0","CriteriaNum":"6","S_A2C4":"5.2","A_6":"Dallas, Texas","S_A4C2":"4","U_A11C6":"0.01","A_2":"Bahrain","U_A10C1":"0","S_A12C1":"3","A_24":"Washington DC","U_A4C4":"0.1","S_A22C3":"1","U_A7C2":"0","S_A4C1":"4","A_4":"Brussels, Belgium","S_A15C5":"0.75","S_A13C6":"0.2","S_A10C4":"7","S_A14C6":"0.37","U_A8C1":"0","U_A18C3":"0","A_19":"Rome, Italy","U_A16C3":"0","U_A11C5":"0.01","A_5":"Copenhagen, Denmark","U_A23C2":"0","U_A20C6":"0.1","S_A20C6":"0.3","S_A15C3":"3","U_A17C2":"0","S_A14C3":"3","ShowWorkingBox":"1","U_A12C1":"0","U_A16C5":"0.1","S_A7C3":"4","S_A9C6":"0.3","U_A1C2":"0","Ranking Method Selector":"WSM","A_16":"Mexico City, Mexico","F_A0C5":"0","U_A15C2":"0","U_A5C6":"0.01","AlternativesNum":"24","U_A13C5":"0.01","C_3":"Electrical Conductivity","U_A10C3":"0","S_A12C5":"4","S_A4C5":"2.8","U_A24C2":"0","S_A4C4":"7.5","S_A14C4":"10","S_A8C5":"1","S_A17C5":"1.2","F_A1C2":"4","S_A11C5":"0.75","U_A4C3":"0","U_A21C6":"0.1","S_A17C3":"3","U_A22C4":"1","A_9":"Hong Kong","U_A2C2":"0","U_A2C6":"0.01","U_A10C4":"1","A_22":"Taipei, Taiwan","S_A6C1":"2","U_A4C1":"0","U_A10C5":"0.1","U_A10C6":"0.01","S_A9C5":"0.8","S_A19C4":"9","S_A11C6":"0.34","S_A19C2":"4","S_A13C1":"1","S_A16C2":"4","S_A18C6":"0.41","U_A18C5":"0.1","U_A6C6":"0.01","S_A3C5":"1.4","U_A17C5":"0.1","U_A8C6":"0.01","S_A13C3":"4","U_A24C5":"0.1","S_A7C2":"4","S_A24C4":"9.5","U_A1C6":"0.01","S_A10C6":"0.15","C_1":"BOD","U_A3C1":"0","S_A23C3":"3","U_A17C4":"1","U_A8C3":"0","S_A7C6":"0.43","U_A7C5":"0.01","F_A1C5":"4","S_A2C2":"4","U_A23C4":"1","S_A22C4":"6","U_A12C3":"0","N_5":"2","S_A3C6":"0.22","S_A23C2":"4","A_23":"Toronto, Canada","U_A11C2":"0","U_A23C6":"0.01","S_A14C2":"4","U_A6C5":"0.1","U_A21C1":"0","U_A22C1":"0","S_A11C1":"3","U_A18C6":"0.01","U_A17C1":"0","U_A3C3":"0","Title":"2026 Water Supply Vulnerabilities Index (WSVI) - Source Water Quality","GraphPercentagesBox":"1","U_A5C4":"1","S_A19C6":"0.17","U_A3C2":"0","U_A24C4":"0.1","U_A19C5":"0.1","S_A7C1":"4","U_A6C3":"0","U_A7C4":"0","S_A20C5":"1.3","U_A5C3":"0","U_A18C4":"0.1","S_A1C2":"4","U_A5C2":"0","U_A3C4":"0","A_21":"Singapore","S_A18C4":"5.5","S_A8C3":"3","S_A24C2":"4","U_A5C1":"0","S_A2C1":"4","S_A5C1":"2","U_A24C1":"0","U_A17C6":"0.01","S_A20C3":"3","U_A19C4":"1","S_A3C1":"4","C_2":"Total Nitrogen","S_A15C2":"3","S_A16C1":"4","U_A20C2":"0","A_12":"London, England","S_A11C3":"3","S_A5C2":"4","S_A17C2":"4","U_A2C4":"0.1","U_A4C2":"0","U_A20C4":"1","S_A8C1":"0","U_A4C5":"0.1","U_A4C6":"0.01","N_3":"1","U_A9C5":"0.1","C_5":"Nitrates","U_A16C2":"0","A_10":"Houston, Texas","U_A14C3":"0","S_A7C5":"0.75","S_A15C6":"0.17","N_2":"1","A_7":"Doha, Qatar","S_A17C6":"0.27","U_A7C3":"0","S_A15C4":"9","U_A23C3":"0","S_A11C4":"5","U_A14C1":"0","U_A14C6":"0.01","S_A8C6":"0.43","S_A10C5":"0.7","U_A21C2":"0","S_A10C1":"1","S_A24C3":"2","U_A20C3":"0","Description":"This is a sub-index for the Source Water Quality criterion in the 2026 WSVI.","U_A15C1":"0","U_A16C6":"0.01","Weighting Method Selector":"-Manual-","U_A22C3":"0","U_A2C3":"0","S_A20C1":"3","F_A0C2":"0","S_A5C4":"9","S_A4C3":"4","U_A16C1":"0","U_A19C2":"0","U_A6C2":"0","S_A24C6":"0.95","C_6":"Total Phosphorus","S_A1C1":"3","U_A10C2":"0","A_15":"Melbourne, Australia","U_A7C6":"0.01","U_A9C6":"0.1","S_A18C2":"4","S_A20C4":"6","U_A17C3":"0","S_A12C4":"9.5","S_A17C4":"9","U_A11C4":"0","U_A12C6":"0.1","S_A21C2":"3","F_A1C6":"0.95","F_A0C3":"0","S_A16C4":"5","U_A24C6":"0","S_A18C3":"4","S_A21C4":"6","C_4":"Dissolved Oxygen","S_A22C6":"0.2","F_A0C6":"0","U_A15C5":"0.01","U_A9C1":"0","U_A1C5":"1","N_1":"2","U_A3C6":"0.01","U_A22C6":"0.1","A_11":"Kuwait City, Kuwait","U_A7C1":"0","U_A11C1":"0","S_A24C5":"0.7","U_A22C5":"0.1","S_A1C3":"3","U_A3C5":"0.1","U_A20C1":"0","U_A21C4":"1","S_A2C3":"4","S_A19C5":"1.2","U_A21C3":"0","U_A12C4":"0.1","A_13":"Los Angeles, California","U_A16C4":"0","U_A21C5":"0.1","S_A18C1":"3","S_A19C1":"4","S_A16C6":"0.41","S_A13C5":"0.65","U_A14C5":"1","S_A14C1":"2","U_A1C1":"0","U_A2C1":"0","S_A20C2":"4","U_A6C1":"0","S_A13C4":"7","U_A2C5":"0.01","S_A9C2":"3"}
						break;case '2026 WSVI - Tap Water Quality sub-index':LS={"S_A6C4":"99999","S_A10C2":"99999","S_A1C7":"544","U_A8C5":"0","S_A12C3":"2.3","A_20":"Shanghai, China","S_A11C7":"99999","U_A15C3":"0","S_A16C5":"99999","A_18":"Riyadh, Saudi Arabia","U_A14C2":"0","U_A13C7":"0","U_A18C2":"0","U_A23C5":"0","S_A3C3":"0.5","U_A6C4":"0","U_A19C1":"0","U_A19C3":"0","S_A4C7":"705","S_A6C5":"1.19","S_A22C2":"0.8","U_A12C5":"0.1","N_6":"2","S_A16C3":"99999","F_A1C4":"1","U_A11C3":"0","U_A4C7":"0","U_A15C4":"0","A_14":"Manchester, England","U_A15C6":"0","U_A23C1":"0","S_A22C5":"0.34","F_A0C1":"5","S_A8C2":"99999","S_A5C6":"0.0023","S_A6C2":"99999","U_A13C3":"0","S_A11C2":"99999","U_A24C3":"0","S_A12C2":"0.4","U_A13C4":"0","S_A2C6":"0.1","F_A0C4":"0.5","U_A13C1":"1","F_A1C1":"10","U_A5C5":"0","F_A0C7":"1250","S_A1C5":"9.08","S_A22C1":"1.7","N_4":"3","U_A12C7":"0","S_A1C6":"0.007","S_A4C6":"0.02","U_A1C4":"0","S_A18C5":"99999","S_A24C1":"0.4","S_A5C3":"0.025","U_A8C2":"0","S_A9C4":"0.05","S_A1C4":"0.01","U_A13C2":"0","S_A5C5":"4.2","S_A21C6":"0.03","S_A23C4":"0","S_A3C2":"0.5","S_A6C6":"0.017","S_A10C3":"15","A_3":"Berlin, Germany","S_A2C5":"2","U_A9C4":"0","S_A23C6":"0.006","S_A3C4":"0.1","U_A22C2":"0","U_A8C4":"0","S_A12C6":"0.71","S_A19C3":"2","U_A14C4":"0","U_A20C5":"0","U_A19C6":"0","F_A1C7":"2500","S_A13C2":"99999","U_A9C2":"0","S_A23C5":"0.51","U_A1C3":"0","S_A14C5":"2.83","U_A13C6":"0","A_17":"Paris, France","S_A23C1":"1.1","S_A6C7":"99999","S_A9C1":"1","F_A1C3":"5","S_A20C7":"99999","S_A21C1":"0.68","S_A17C7":"698","S_A21C7":"625","S_A17C1":"99999","S_A6C3":"0","S_A21C5":"4.07","S_A8C4":"99999","S_A15C1":"1","S_A9C3":"8","S_A7C4":"1","U_A12C2":"0","S_A8C7":"99999","A_1":"Amsterdam, Holland","S_A21C3":"0.5","A_8":"Dubai, UAE","U_A18C1":"0","U_A9C3":"0","CriteriaNum":"7","S_A2C4":"1","U_A22C7":"0","A_6":"Dallas, Texas","S_A4C2":"0.06","U_A11C6":"0","A_2":"Bahrain","U_A10C1":"0.1","S_A12C1":"1.3","A_24":"Washington DC","U_A4C4":"0","S_A22C3":"1.1","U_A7C2":"1","S_A4C1":"0.5","S_A23C7":"411","A_4":"Brussels, Belgium","S_A15C5":"0.54","S_A13C6":"99999","S_A10C4":"99999","U_A7C7":"0","S_A14C6":"0.0099","U_A8C1":"0","S_A2C7":"1800","U_A18C3":"0","A_19":"Rome, Italy","U_A11C5":"0","U_A16C3":"0","A_5":"Copenhagen, Denmark","S_A19C7":"896","U_A23C2":"0","U_A20C6":"0","S_A20C6":"99999","S_A15C3":"10","U_A17C2":"0","S_A14C3":"80.5","ShowWorkingBox":"1","U_A12C1":"0","U_A16C5":"0","S_A7C3":"5","U_A1C7":"0","S_A9C6":"0.016","U_A1C2":"0","Ranking Method Selector":"WSM","A_16":"Mexico City, Mexico","F_A0C5":"25","U_A15C2":"0","U_A5C6":"0","U_A5C7":"0","AlternativesNum":"24","U_A13C5":"0","C_3":"Lead\n(Pb μg/L | ppb)","U_A10C3":"0","U_A2C7":"1","S_A12C5":"32.5","S_A4C5":"22.7","U_A19C7":"0","U_A3C7":"0","U_A24C2":"0","S_A14C4":"0.13","S_A17C5":"36","S_A8C5":"99999","S_A4C4":"0.05","F_A1C2":"3","S_A11C5":"99999","U_A4C3":"0","U_A21C6":"0","S_A17C3":"99999","U_A22C4":"0","A_9":"Hong Kong","U_A2C2":"0","U_A2C6":"0","U_A10C4":"0","A_22":"Taipei, Taiwan","S_A6C1":"99999","U_A4C1":"0","S_A9C7":"238","U_A10C5":"0","U_A10C6":"0.1","S_A9C5":"12","S_A19C4":"99999","S_A11C6":"99999","S_A19C2":"2","S_A16C7":"99999","S_A13C1":"7","S_A16C2":"99999","U_A20C7":"0","S_A18C6":"99999","U_A18C5":"0","U_A6C6":"0","S_A3C5":"4.38","U_A17C5":"1","U_A8C6":"0","S_A13C3":"15","U_A24C5":"0","S_A7C2":"2","S_A24C4":"99999","U_A1C6":"0","S_A10C6":"0.3","C_1":"Arsenic\n(As μg/L | ppb)","U_A3C1":"0","S_A23C3":"6.8","U_A17C4":"0","U_A8C3":"0","U_A24C7":"0","S_A7C6":"0.035","U_A21C7":"0","U_A7C5":"0","F_A1C5":"50","S_A2C2":"5","U_A23C4":"0","S_A22C4":"0.03","U_A12C3":"0","N_5":"2","S_A23C2":"0.02","S_A3C6":"0.03","A_23":"Toronto, Canada","U_A11C2":"0","U_A23C6":"0","S_A14C2":"0.09","U_A6C5":"0","U_A18C6":"0","U_A21C1":"0","S_A11C1":"99999","U_A22C1":"0","U_A17C1":"0","U_A3C3":"0","Title":"2026 Water Supply Vulnerabilities Index (WSVI) - Tap Water Quality","GraphPercentagesBox":"1","U_A5C4":"0","S_A19C6":"0.1","U_A3C2":"0","U_A24C4":"0","U_A19C5":"0.1","S_A14C7":"134","S_A7C1":"2","U_A6C3":"0","U_A7C4":"0","S_A20C5":"99999","U_A5C3":"0","U_A9C7":"0","U_A18C4":"0","S_A1C2":"0.02","U_A5C2":"0","U_A3C4":"0","A_21":"Singapore","S_A18C4":"99999","S_A18C7":"99999","S_A24C2":"99999","U_A5C1":"0","S_A2C1":"50","U_A16C7":"0","S_A10C7":"99999","S_A3C7":"1040","S_A5C1":"0.8","S_A8C3":"99999","U_A17C6":"0","U_A24C1":"0","S_A20C3":"99999","U_A18C7":"0","S_A3C1":"0.39","U_A19C4":"0","C_2":"Cadmium\n(Cd μg/L | ppb)","S_A15C2":"0.2","S_A16C1":"99999","U_A20C2":"0","A_12":"London, England","S_A11C3":"99999","S_A5C2":"0.005","S_A17C2":"99999","U_A2C4":"0","U_A4C2":"0","U_A20C4":"0","S_A8C1":"99999","U_A4C5":"0","U_A4C6":"0","N_3":"3","U_A23C7":"0","U_A9C5":"0","C_5":"Nitrate (NO₃⁻\nmg/L | ppm)","U_A14C3":"0","A_10":"Houston, Texas","U_A16C2":"0","S_A15C7":"130","S_A7C5":"1","S_A15C6":"0.047","N_2":"3","A_7":"Doha, Qatar","S_A17C6":"99999","U_A23C3":"0","S_A15C4":"0.3","U_A6C7":"0","U_A7C3":"0","S_A11C4":"99999","U_A15C7":"0","U_A14C1":"0","U_A14C6":"0","S_A8C6":"99999","N_7":"1","C_7":"Conductivity (uS/cm @20-25°C)","S_A10C5":"1.4","U_A21C2":"0","S_A10C1":"6.7","S_A7C7":"99999","S_A24C3":"35.9","BarChartSortBox":"1","U_A20C3":"0","Description":"This is a sub-index for the Tap Water Quality criterion in the 2026 WSVI.\nWhere statistics are unavailable, 99999 was inserted to symbolise this, which is mathematically equivalent or entering the worst threshold.","U_A15C1":"0","U_A16C6":"0","U_A10C7":"0","Weighting Method Selector":"-Manual-","U_A22C3":"0","U_A2C3":"0","S_A20C1":"99999","F_A0C2":"1.5","S_A5C4":"0.001","S_A4C3":"0.3","U_A16C1":"0","U_A19C2":"1","U_A6C2":"0","S_A12C7":"625","S_A24C6":"99999","C_6":"Nitrite (NO₂⁻\nmg/L | ppm)","S_A1C1":"1.24","U_A10C2":"0","A_15":"Melbourne, Australia","U_A7C6":"0","U_A9C6":"0","S_A18C2":"99999","S_A20C4":"99999","U_A17C3":"0","S_A12C4":"0.07","S_A17C4":"99999","U_A11C4":"0","U_A12C6":"0","S_A21C2":"0.2","F_A1C6":"0.5","F_A0C3":"2.5","U_A8C7":"0","S_A16C4":"99999","U_A24C6":"0","S_A18C3":"99999","S_A21C4":"0.03","C_4":"Mercury\n(Hg μg/L | ppb)","S_A22C6":"0.3","F_A0C6":"0.25","U_A15C5":"0","U_A9C1":"0","U_A1C5":"0","N_1":"3","U_A22C6":"0.1","A_11":"Kuwait City, Kuwait","U_A7C1":"0","U_A3C6":"0","U_A11C1":"0","S_A24C5":"8.86","U_A17C7":"0","U_A22C5":"0","S_A1C3":"0.2","U_A3C5":"0","S_A24C7":"99999","U_A20C1":"0","S_A2C3":"10","S_A19C5":"37.9","U_A12C4":"0","U_A21C3":"0","A_13":"Los Angeles, California","U_A16C4":"0","U_A21C5":"0","S_A18C1":"99999","S_A19C1":"2.9","S_A5C7":"1010","U_A21C4":"0","U_A11C7":"0","S_A16C6":"99999","S_A13C5":"6.2","U_A14C7":"0","U_A14C5":"0","S_A14C1":"0.48","S_A13C7":"99999","S_A22C7":"99999","U_A1C1":"0","U_A2C1":"0","S_A20C2":"99999","U_A6C1":"0","S_A13C4":"99999","U_A2C5":"0","S_A9C2":"1"}
						break;case '2017 Manual Weights & WSM':LS={"A_8":"A8","A_7":"A7","A_6":"A6","A_5":"A5","A_4":"A4","A_3":"A3","A_2":"A2","A_1":"A1","Ranking Method Selector":"WSM","C_9":"C9","C_8":"C8","C_7":"C7","C_6":"C6","C_5":"C5","C_4":"C4","C_3":"C3","C_2":"C2","C_1":"C1","F_A1C9":"0","F_A1C8":"0","F_A1C7":"0","F_A1C6":"0","F_A1C5":"0","F_A1C4":"0","F_A1C3":"0","F_A1C2":"0","F_A1C1":"0","F_A0C9":"10","F_A0C8":"10","F_A0C7":"10","F_A0C6":"10","F_A0C5":"10","F_A0C4":"10","F_A0C3":"10","F_A0C2":"10","F_A0C1":"10","S_A8C9":"2","S_A8C8":"1","S_A8C7":"2","S_A8C6":"3","S_A8C5":"3","S_A8C4":"3","S_A8C3":"3","S_A8C2":"1","S_A8C1":"1","S_A7C9":"2","S_A7C8":"2","S_A7C7":"3","S_A7C6":"3","S_A7C5":"1","S_A7C4":"2","S_A7C3":"3","S_A7C2":"2","S_A7C1":"1","S_A6C9":"2","S_A6C8":"1","S_A6C7":"1","S_A6C6":"3","S_A6C5":"3","S_A6C4":"2","S_A6C3":"2","S_A6C2":"2","S_A6C1":"2","S_A5C9":"1","S_A5C8":"2","S_A5C7":"3","S_A5C6":"1","S_A5C5":"3","S_A5C4":"3","S_A5C3":"2","S_A5C2":"1","S_A5C1":"1","S_A4C9":"1","S_A4C8":"2","S_A4C7":"2","S_A4C6":"1","S_A4C5":"2","S_A4C4":"1","S_A4C3":"3","S_A4C2":"2","S_A4C1":"2","S_A3C9":"2","S_A3C8":"1","S_A3C7":"3","S_A3C6":"2","S_A3C5":"3","S_A3C4":"1","S_A3C3":"2","S_A3C2":"2","S_A3C1":"2","S_A2C9":"2","S_A2C8":"2","S_A2C7":"3","S_A2C6":"3","S_A2C5":"3","S_A2C4":"3","S_A2C3":"3","S_A2C2":"2","S_A2C1":"2","S_A1C9":"1","S_A1C8":"1","S_A1C7":"3","S_A1C6":"2","S_A1C5":"2","S_A1C4":"3","S_A1C3":"1","S_A1C2":"2","S_A1C1":"1","AlternativesNum":"8","N_9":"1","N_8":"1","N_7":"1","N_6":"1","N_5":"1","N_4":"1","N_3":"1","N_2":"1","N_1":"2","Weighting Method Selector":"-Manual-","CriteriaNum":"9","Description":"Source: https://web.archive.org/web/20240611010826/https://ejurnal.stmik-budidarma.ac.id/index.php/ijics/article/download/528/513","Title":"2017 Manual Weights & WSM","ShowWorkingBox":1,"UncertaintiesBox":0}
						break;case '2020 AHP & WPM':LS={"A_6":"Model 6","A_5":"Model 5","A_4":"Model 4","A_3":"Model 3","A_2":"Model 2","A_1":"Model 1","Ranking Method Selector":"WPM","C_7":"Color","C_6":"Brand","C_5":"Screen Size","C_4":"RAM","C_3":"Operating System","C_2":"Hard Disk Capacity","C_1":"Processor","F_A1C7":"0","F_A1C6":"0","F_A1C5":"0","F_A1C4":"0","F_A1C3":"0","F_A1C2":"0","F_A1C1":"0","F_A0C7":"9","F_A0C6":"9","F_A0C5":"7","F_A0C4":"7","F_A0C3":"9","F_A0C2":"9","F_A0C1":"7","S_A6C7":"3","S_A6C6":"5","S_A6C5":"7","S_A6C4":"5","S_A6C3":"5","S_A6C2":"3","S_A6C1":"5","S_A5C7":"9","S_A5C6":"9","S_A5C5":"7","S_A5C4":"7","S_A5C3":"9","S_A5C2":"9","S_A5C1":"7","S_A4C7":"9","S_A4C6":"2","S_A4C5":"3","S_A4C4":"3","S_A4C3":"9","S_A4C2":"5","S_A4C1":"3","S_A3C7":"5","S_A3C6":"7","S_A3C5":"7","S_A3C4":"7","S_A3C3":"9","S_A3C2":"5","S_A3C1":"7","S_A2C7":"3","S_A2C6":"3","S_A2C5":"7","S_A2C4":"5","S_A2C3":"5","S_A2C2":"9","S_A2C1":"7","S_A1C7":"3","S_A1C6":"9","S_A1C5":"5","S_A1C4":"5","S_A1C3":"3","S_A1C2":"3","S_A1C1":"5","AlternativesNum":"6","D_R7C6":"5","N_R7C6":"1","D_R7C5":"7","N_R7C5":"1","D_R7C4":"9","N_R7C4":"1","D_R7C3":"3","N_R7C3":"1","D_R7C2":"5","N_R7C2":"1","D_R7C1":"9","N_R7C1":"1","D_R6C5":"3","N_R6C5":"1","D_R6C4":"3","N_R6C4":"1","D_R6C3":"1","N_R6C3":"3","D_R6C2":"2","N_R6C2":"1","D_R6C1":"7","N_R6C1":"1","D_R5C4":"2","N_R5C4":"1","D_R5C3":"1","N_R5C3":"3","D_R5C2":"1","N_R5C2":"3","D_R5C1":"2","N_R5C1":"1","D_R4C3":"1","N_R4C3":"5","D_R4C2":"1","N_R4C2":"3","D_R4C1":"3","N_R4C1":"1","D_R3C2":"3","N_R3C2":"1","D_R3C1":"7","N_R3C1":"1","D_R2C1":"5","N_R2C1":"1","Weighting Method Selector":"AHP","CriteriaNum":"7","Description":"Source: https://doi.org/10.14488/BJOPM.2020.017","Title":"2020 AHP & WPM","ShowWorkingBox":1,"UncertaintiesBox":0}
						break;case '2020 AHP & PROMETHEE':LS={"A_6":"Model 6","A_5":"Model 5","A_4":"Model 4","A_3":"Model 3","A_2":"Model 2","A_1":"Model 1","Ranking Method Selector":"PROMETHEE II","C_7":"Color","C_6":"Brand","C_5":"Screen Size","C_4":"RAM","C_3":"Operating System","C_2":"Hard Disk Capacity","C_1":"Processor","F_A1C7":"3","F_A1C6":"2","F_A1C5":"3","F_A1C4":"5","F_A1C3":"3","F_A1C2":"5","F_A1C1":"3","F_A0C7":"9","F_A0C6":"9","F_A0C5":"9","F_A0C4":"9","F_A0C3":"9","F_A0C2":"9","F_A0C1":"7","S_A6C7":"3","S_A6C6":"5","S_A6C5":"7","S_A6C4":"5","S_A6C3":"5","S_A6C2":"5","S_A6C1":"3","S_A5C7":"9","S_A5C6":"9","S_A5C5":"7","S_A5C4":"7","S_A5C3":"9","S_A5C2":"7","S_A5C1":"5","S_A4C7":"9","S_A4C6":"2","S_A4C5":"9","S_A4C4":"9","S_A4C3":"9","S_A4C2":"9","S_A4C1":"7","S_A3C7":"5","S_A3C6":"7","S_A3C5":"7","S_A3C4":"7","S_A3C3":"9","S_A3C2":"9","S_A3C1":"5","S_A2C7":"3","S_A2C6":"3","S_A2C5":"7","S_A2C4":"5","S_A2C3":"5","S_A2C2":"7","S_A2C1":"5","S_A1C7":"3","S_A1C6":"9","S_A1C5":"3","S_A1C4":"5","S_A1C3":"3","S_A1C2":"5","S_A1C1":"3","AlternativesNum":"6","D_R7C6":"5","N_R7C6":"1","D_R7C5":"7","N_R7C5":"1","D_R7C4":"9","N_R7C4":"1","D_R7C3":"3","N_R7C3":"1","D_R7C2":"5","N_R7C2":"1","D_R7C1":"9","N_R7C1":"1","D_R6C5":"3","N_R6C5":"1","D_R6C4":"3","N_R6C4":"1","D_R6C3":"1","N_R6C3":"3","D_R6C2":"2","N_R6C2":"1","D_R6C1":"7","N_R6C1":"1","D_R5C4":"2","N_R5C4":"1","D_R5C3":"1","N_R5C3":"3","D_R5C2":"1","N_R5C2":"3","D_R5C1":"2","N_R5C1":"1","D_R4C3":"1","N_R4C3":"5","D_R4C2":"1","N_R4C2":"3","D_R4C1":"3","N_R4C1":"1","D_R3C2":"3","N_R3C2":"1","D_R3C1":"7","N_R3C1":"1","D_R2C1":"5","N_R2C1":"1","Weighting Method Selector":"AHP","CriteriaNum":"7","Description":"Sources: https://doi.org/10.2478/fman-2020-0008 & \nhttps://web.archive.org/web/20240420023810/https://www.econstor.eu/bitstream/10419/237008/1/1752580664.pdf","Title":"2020 AHP & PROMETHEE I & II","ShowWorkingBox":1,"UncertaintiesBox":0}
					}
					if(LS!=''){
						// Apply the selected demo without reloading the page.
						ApplyStoredMCAData(LS)
						Demos.value=''
						localStorage.removeItem('Demos')
					}
				}
			},{passive:1})
		}
// Apparently, it is essential to put a comment at the end of some files like .css and .js for other comments to stick in VSCodium based on indentation, so the entire purpose of this comment is to explain and enable exactly that.
