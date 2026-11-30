'use strict'
/* Rules for functions to qualify to be in this file:
	1) Must relate to HTMl, so not something generic that can run in NodeJS. That's why MathFunctions.js is a separate file.
	2) Must be applicable to multiple of my .html projects. Functions that are only applicable to one should be in its dedicated .js file,
		like MCA.js for the MCA Solver.
*/

// DOM Nicknames
	const doc=document,gEBID=doc.getElementById.bind(doc),gEBCN=doc.getElementsByClassName.bind(doc),gEBTN=doc.getElementsByTagName.bind(doc)
	,dqSA=doc.querySelectorAll.bind(doc),dqS=doc.querySelector.bind(doc), docBody=doc.body
	,Create=doc.createElement.bind(doc),CreateNS=doc.createElementNS.bind(doc)//,aEL = addEventListener.bind(doc)
	,Arr=Array,Ev=Event,Numb=Number// May Do: ,Str=String
	,lS=localStorage
	// May Do: Object, Boolean, console & its functions

// KeyDown functions
	,SingleNumKeyDown=ev=>{
		/*To Do: if(['Enter'].includes(ev.key)){

		const Col = ev.target.parentNode.cellIndex, tBody = ev.target.parentNode.parentNode.parentNode
		let Row = ev.target.parentNode.parentNode.rowIndex

		if([ev.target.parentNode.firstChild].includes(ev.target)){Focus On firstChild}else{Focus On lastChild}

		if(ev.shiftKey){--Row}else{++Row}}

		return ev.preventDefault()

		\n else */

		//To Do: Cycle to start/end on last/first.
		if (['Enter'].includes(ev.key)){if(ev.shiftKey){/*[]-1.select()*/}else{console.log()/*[]+1.select()*/}}
		else if (['Tab'].includes(ev.key)){}
		// else if (['Delete', 'Backspace'].includes(ev.key)){ev.target.value=''; ev.target.dispatchEvent(new Ev('input'))}
		else if ((ev.ctrlKey) && ['a', 'A', 'x', 'X', 'c', 'C', 'v', 'V'].includes(ev.key)) {}
		else if (!['ArrowUp', 'ArrowDown', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(ev.key))
		ev.preventDefault()
	}

// Click functions
	,DownloadHTML=()=>{// ⬇️ Download this app as .html (Ctrl+S)
		const a=Create('a');a.href=URL.createObjectURL(new Blob([`<!DOCTYPE html>${doc.documentElement.outerHTML}`],{type:'text/html'}))
		a.download=doc.title+'.html';a.style.display='none';docBody.appendChild(a);a.click();docBody.removeChild(a);URL.revokeObjectURL(a.href)
	}
	/* May Do: fork DownloadHTML from F12DevToolsConsoleCommands.js so it skips sw.js but bundles all other .js and .css and .svg,
		so this works on both the formatted and minified version.
	*/

	/* Make Ctrl+S and a '⬇️' <button> only download the .html, not other files like sw.js that's needed to be external to support a PWA because
		it's not useful for the user when only wanting to run .html or back it up by itself, so only downloading the .html declutters.
	*/

	,Download_SVG=(e,t)=>{// e = element , t = Type Of Chart
		const SaveWindow=Create('a'),Title=gEBID('Title').value

		SaveWindow.download=(Title==''?doc.title:Title)+' - '+t+'.svg'

		SaveWindow.href=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(e)],{type:'image/svg+xml'}))

		doc.body.appendChild(SaveWindow);SaveWindow.click()
	}//e.g. gEBID('ExportSVGButton').addEventListener('click',()=>Download_SVG_as_SVG(dqS('svg'),'Graph'))

	,GetLocalStorageJSON=()=>JSON.stringify(Object.fromEntries(
		Array.from({length:localStorage.length},(_,Index)=>{
			const Key=localStorage.key(Index)
			return [Key,localStorage.getItem(Key)]
		})
	),null,'\t')
	,GetLocalStorageJSONBlob=()=>new Blob(
		[GetLocalStorageJSON()]
		,{type:'application/json;charset=utf-8'}
	)
	,ImportLocalStorageJSON=async File=>{
		const Data=JSON.parse((await File.text()).replace(/^\uFEFF/,'').trim())

		if(
			!Data
			||Array.isArray(Data)
			||typeof Data!='object'
			||Object.values(Data).some(Value=>
				!['string','number','boolean'].includes(typeof Value)
			)
		)
			throw new Error('Invalid localStorage JSON')

		// Replace localStorage only after the complete file passes validation.
		localStorage.clear()
		Object.entries(Data).forEach(Entry=>
			localStorage.setItem(Entry[0],String(Entry[1]))
		)

		return Data
	}
	,DownloadLocalStorageJSON=()=>{
		const Link=Create('a')
			,Title=gEBID('Title')?.value
			,URLReference=URL.createObjectURL(GetLocalStorageJSONBlob())

		Link.href=URLReference
		Link.download=`${Title||doc.title} User Inputs.json`
		Link.hidden=true
		doc.body.append(Link)
		Link.click()
		Link.remove()
		setTimeout(()=>URL.revokeObjectURL(URLReference))
	}

// Input
	,IDInput=ev=>{const IN=ev.target.value,ID=ev.target.id;IN==''?localStorage.removeItem(ID):localStorage.setItem(ID,IN)}
	,ClassInput=ev=>{
		const IN = ev.target.value, Class=ev.target.classList[0]
		Array.from(gEBCN(Class)).forEach(Element => Element.value = IN); IN==''?localStorage.removeItem(Class):localStorage.setItem(Class,IN)
	}
	,AutoExpand=TextArea=>{TextArea.style.height='auto';TextArea.style.height=TextArea.scrollHeight+'px'}
// Custom Input Text Num functions()
	,EnterTable=ev=>{ // Like in spreadsheets and the 'Tab' key, focus on a different input field when the 'Enter' key is pressed, including with Shift.
		if(['Enter','NumpadEnter'].includes(ev.code)){
			const Input=ev.target,CellIndex=Input.parentElement.cellIndex,Table=Input.closest('table'),LastRowIndex=Table.rows.length-1
			,ShiftKey=ev.shiftKey
			let RowIndex=Input.parentElement.parentElement.rowIndex,NumberOfInputChildren,SelectedCell
			,ChildIndex=Array.prototype.indexOf.call(Input.parentElement.getElementsByTagName('input'),Input)

			do{
				if(ShiftKey)// Up ⬆
					RowIndex!=1?--RowIndex:RowIndex=LastRowIndex
				else//Down ⬇
					RowIndex!=LastRowIndex?++RowIndex:RowIndex=1

				SelectedCell=Table.rows[RowIndex].cells[CellIndex]
				NumberOfInputChildren=SelectedCell.getElementsByTagName('input').length
			}while(NumberOfInputChildren==0)//Loop until reaching a cell with an input element

			//May Do: cycle to the next or previous input cell horizontally including uncertainty when going to end or beginning, like tab

			const SelectedInput=SelectedCell.getElementsByTagName('input')[Math.min(ChildIndex,NumberOfInputChildren-1)]
			SelectedInput.select();SelectedInput.scrollIntoView({block:'center'})
		}
	}

// Load
	,GetLocalStorageByID=Target=>{const LS=lS.getItem(Target.id);LS!=null&&(Target.value=LS)}
	,CheckBoxes=doc.querySelectorAll('[type=checkbox]')

	,ExpandingButtons=gEBCN('ExpandingButton'),CopyButtons=gEBCN('Copy Button')
	,CopyButtonFunction=(ev,s)=>{navigator.clipboard.writeText(s);ev.target.textContent='📋 Copied to clipboard!'} // s = string to copy to clipboard 📋

	for(let C=CheckBoxes.length;C-->0;){
		const CheckBox=CheckBoxes[C],ID=CheckBox.id,DefaultValue=Number(CheckBox.checked),LS=JSON.parse(localStorage.getItem(ID))
		LS==null||(CheckBox.checked=LS)
		CheckBox.addEventListener('input',()=>{
			const IN=Number(CheckBox.checked);IN!=DefaultValue?localStorage.setItem(ID,IN):localStorage.removeItem(ID)
		},{passive:true})
		CheckBox.addEventListener('keydown',ev=>ev.key==='Enter'&&CheckBox.click(),{passive:1}) // Selecting a checkbox and pressing Enter toggles it.
		CheckBox.addEventListener('mouseleave',()=>CheckBox.blur(),{passive:1})
	}

	for(let c=CopyButtons.length;--c>=0;){
		const CopyButton=CopyButtons[c]
		CopyButton.addEventListener('mouseleave',()=>CopyButton.textContent='📋 Copy to clipboard',{passive:1})
		CopyButton.addEventListener('blur',()=>CopyButton.textContent='📋 Copy to clipboard',{passive:1})
		// 'focusout' would also work, but 'blur' is more performant
	}

	for(let L=ExpandingButtons.length;L-->0;){
		const ExpandingButton=ExpandingButtons[L],FoldingDiv=ExpandingButton.parentElement
		,ID=ExpandingButton.id,DefaultHeight=FoldingDiv.scrollHeight+'px',StorageHeight=localStorage.getItem(ID)
		,FoldingCheckBoxes=FoldingDiv.querySelectorAll('label,[type=checkbox]')
		StorageHeight==null||(FoldingDiv.style.height=StorageHeight)
		ExpandingButton.addEventListener('click',ev=>{
			const ExpandingButton=ev.target,FoldingDiv=ExpandingButton.parentElement
			let CurrentHeight
			FoldingDiv.style.height=='43px'?(FoldingDiv.style.height='auto'):(CurrentHeight=FoldingDiv.style.height='43px')
			CurrentHeight!=DefaultHeight?localStorage.setItem(ID,CurrentHeight):localStorage.removeItem(ID)
		})
		for(let L=FoldingCheckBoxes.length;L-->0;){
			FoldingCheckBoxes[L].addEventListener('focus',()=>{
				const CurrentHeight=FoldingDiv.style.height='auto'
				CurrentHeight!=DefaultHeight?localStorage.setItem(ID,CurrentHeight):localStorage.removeItem(ID)
			},{passive:1})
		}
	}
	doc.addEventListener('mousedown',ev=>{
		if(ev.detail>1&&ev.target.closest('label'))ev.preventDefault()
	})
	// ,PrintButton=gEBID('🖨️')
	// PrintButton&&PrintButton.addEventListener('click',()=>window.print(),{passive:1})/* && to check if it exists
	//    replaces onclick='window.print()' inside <button id='🖨️'onclick='window.print()'></button>
	// */
	/*
		HTML: <button id='🖨️'></button>
		CSS: #🖨️::after{content:'🖨️ Print Page as .pdf (Ctrl+P)'}
		JS: gEBID('🖨️').addEventListener('click',()=>window.print())
	*/

// Hover
	// Lose focus from any <button> and <label> when stopping to hover over them.
	Arr.from(gEBTN('button')).forEach(Button=>Button.addEventListener('mouseleave',()=>Button.blur(),{passive:1}))
	Arr.from(gEBTN('label')).forEach(Label=>Label.addEventListener('mouseleave',()=>{Label.control?.blur();Label.blur()},{passive:1}))

// document.addEventListeners 
	// Connect the optional localStorage JSON import and export controls.
	gEBID('DownloadLocalStorageButton')?.addEventListener('click',DownloadLocalStorageJSON)
	gEBID('UploadLocalStorage')?.addEventListener('change',async ev=>{
		const Input=ev.target,File=Input.files[0]
		if(!File)return

		const Data=await ImportLocalStorageJSON(File)

		Input.value=''
		doc.dispatchEvent(new CustomEvent('LocalStorageImported',{detail:Data}))
	})

	doc.addEventListener('keydown',ev=>{if(ev.ctrlKey&&ev.key==='s'){ev.preventDefault();DownloadHTML()}})
	gEBID('⬇️')?.addEventListener('click',DownloadHTML)

	doc.addEventListener('keydown',ev=>ev.key==='Escape'&&doc.activeElement.blur()) // Unfocus when the Esc key is pressed. Similar to text editors.

	// When exiting full screen, always go back vertically in the page to where the user was when entering it.
	let y=0
	const FullScreen=ev=>{y=window.scrollY;ev.target.nextElementSibling.requestFullscreen()} // The full screen <button> needs to be just before its <svg>.
	doc.addEventListener('fullscreenchange',()=>doc.fullscreenElement||window.scrollTo(0,y)) // when exiting full screen, vertically scroll to y.

// Apparently, it is essential to put a comment at the end of some files like .css and .js for other comments to stick in VSCodium based on indentation, so the entire purpose of this comment is to explain and enable exactly that.