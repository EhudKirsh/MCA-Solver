{// Let  All Constants & Variables In This JS File Be Garbage Collected
	const DropdownFilters=document.getElementsByClassName('DropdownFilter')
	for(let l=DropdownFilters.length;--l>=0;){
		const DropdownFilter=DropdownFilters[l],ID=DropdownFilter.id,DIV=DropdownFilter.nextElementSibling
		,Options=DIV.children,LS=localStorage.getItem(ID)
		,SwitchHover=ev=>{
			//May Do: Change Colors Of Background & Text Of Hovered & Currently Selected Option To What They Were For Native Select
			if(ev.code=='Escape'){
				// for(let L=Options.length;--L>=0;){
				//	 const Option=Options[L]
				//	 Option.style.display='none'
				// }
				// DIV.style.display='none'
				// DropdownFilter.value=DropdownFilter.placeholder
				DropdownFilter.blur()
			}else if(['ArrowUp','ArrowDown'].includes(ev.code)||ev.deltaY!=undefined){
				ev.preventDefault()
				const DisplayedOptions=Array.from(Options).filter(option=>option.style.display!='none')
				,FinalOptionIndex=DisplayedOptions.length-1
				if(FinalOptionIndex!=-1){
					let HoveredOption=''
					for(let i=-1;++i<=FinalOptionIndex;){
						const DisplayedOption=DisplayedOptions[i]
						if(DisplayedOption.style.backgroundColor.startsWith('rgb(221'))HoveredOption=i
						DisplayedOption.style.backgroundColor='#fff'
					}
					if(ev.code=='ArrowUp'||ev.deltaY<0){
						if([0,''].includes(HoveredOption)){
							HoveredOption=FinalOptionIndex
						}else{
							--HoveredOption
						}
					}else{ // if(ev.code=='ArrowDown'||ev.deltaY>0)
						if([FinalOptionIndex,''].includes(HoveredOption)){
							HoveredOption=0
						}else{
							++HoveredOption
						}
					}
					DisplayedOptions[HoveredOption].dispatchEvent(new Event('mouseenter'))
				}
			}
		}
		[undefined,null,'null'].includes(LS)||(DropdownFilter.value=Options[LS].textContent)
		DropdownFilter.addEventListener('wheel',SwitchHover,{passive:0})
		DropdownFilter.addEventListener('keydown',SwitchHover)
		DropdownFilter.addEventListener('keyup',ev=>{
			if(ev.code=='Enter'){
				const DisplayedOptions=Array.from(Options).filter(option=>option.style.display!='none')
				,FinalOptionIndex=DisplayedOptions.length-1
				if(FinalOptionIndex!=-1){
					let HoveredOption=''
					for(let i=-1;++i<=FinalOptionIndex;){
						const DisplayedOption=DisplayedOptions[i]
						if(DisplayedOption.style.backgroundColor.startsWith('rgb(221'))HoveredOption=i
						DisplayedOption.style.backgroundColor='#fff'
					}
					if(HoveredOption==''){
						const SelectedOption=localStorage.getItem(ID)
						HoveredOption=[undefined,null,'null'].includes(SelectedOption)?0:Array.from(DisplayedOptions).indexOf(Options[SelectedOption])
					}
					DropdownFilter.value=DisplayedOptions[HoveredOption].textContent
				}
				DropdownFilter.blur()
			}
		})
		DropdownFilter.addEventListener('focus',()=>{
			DIV.style.display='block'
			DIV.style.left=DropdownFilter.offsetLeft+'px'
			DropdownFilter.placeholder=DropdownFilter.value
			DropdownFilter.value=''
			const SelectedOption=localStorage.getItem(ID)
			if(![undefined,null,'null'].includes(SelectedOption)){
				Options[SelectedOption].style.backgroundColor='#ddd'
			}
			for(let L=Options.length;--L>=0;){
				Options[L].style.display='block'
			}
		})
		DropdownFilter.addEventListener('blur',()=>{
			DIV.style.display='none'
			const IN=DropdownFilter.value.toUpperCase(),SelectedOption=localStorage.getItem(ID)
			localStorage.removeItem(ID)
			if(![undefined,null,'null'].includes(SelectedOption)){
				DropdownFilter.placeholder=Options[SelectedOption].textContent
			}
			DropdownFilter.value=''
			let Empty=1
			for(let L=Options.length;--L>=0;){
				const Option=Options[L],TextContent=Option.textContent
				Option.style.backgroundColor='#fff'
				Option.style.display='none'
				if(IN==TextContent.toUpperCase()){
					const SelectedOption=L
					localStorage.setItem(ID,SelectedOption)
					DropdownFilter.value=TextContent;Empty=0
					Option.dispatchEvent(new Event('click'));DropdownFilter.dispatchEvent(new Event('change'))
				}
			}
			if(Empty==1){
				DropdownFilter.value=DropdownFilter.placeholder
				SelectedOption==null?localStorage.removeItem(ID):localStorage.setItem(ID,SelectedOption)
			}
		})
		DropdownFilter.addEventListener('input',()=>{
			const IN=DropdownFilter.value.toUpperCase();let SomeAreShown=0
			for (let L=Options.length;--L>=0;) {
				const Option=Options[L]
				if(Option.textContent.toUpperCase().indexOf(IN)>-1){
					Option.style.display='block';SomeAreShown=1
				}else{
					Option.style.display='none'
				}
			}
			if(SomeAreShown==0)DIV.style.display='none'
		})
		DIV.style.display='block';DIV.style.top=DropdownFilter.getBoundingClientRect.y+DropdownFilter.clientHeight+4+'px'

		for(let L=Options.length;--L>=0;){ const Option=Options[L]; Option.style.display='block' }
		DropdownFilter.style.width=DIV.offsetWidth+8+'px'
		for(let L=Options.length;--L>=0;){
			const Option=Options[L]
			Option.style='display:none;color:black;padding:4px 8px;text-decoration:none'
			Option.addEventListener('mousedown',()=>{ DropdownFilter.value=Option.textContent;DropdownFilter.blur() })
			Option.addEventListener('mouseleave',()=>{ for(let L=Options.length;--L>=0;)Options[L].style.backgroundColor='#fff' })
			Option.addEventListener('mouseenter',()=>{
				for(let L=Options.length;--L>=0;)Options[L].style.backgroundColor='#fff'
				Option.style.backgroundColor='#ddd'
			})
			Option.addEventListener('wheel',ev=>{
				ev.preventDefault()
				if(ev.deltaY<0){
					DropdownFilter.dispatchEvent(new KeyboardEvent('keydown',{'code':'ArrowUp'}))
				}else{
					DropdownFilter.dispatchEvent(new KeyboardEvent('keydown',{'code':'ArrowDown'}))
				}
			},{passive:0})
		}
	}
	window.addEventListener('resize',()=>{
		for(let l=DropdownFilters.length;--l>=0;){
			const DropdownFilter=DropdownFilters[l],DIV=DropdownFilter.nextElementSibling
			,PreDisplay=DIV.style.display
			DIV.style.display='block'
			DIV.style.left=DropdownFilter.offsetLeft+'px'
			PreDisplay=='none'&&(DIV.style.display='none')
		}
	},{passive:1})
}