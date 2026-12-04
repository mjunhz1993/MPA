function shop(){
	loadCSS('shop');

	var d = [];
	d.popup = createPOPUPbox();
	d.popupBox = d.popup.find('.popupBox');

	d.popupBox
	.css({
		'padding': '5px 10px',
		'width': '90%'
	})
	.html(shop_HTML());

	d.input = d.popup.find('input');

	d.popupBox
	.find('form')
	.on('submit', function(e){ shop_search(d,e) });

	d.popup.fadeIn('fast', function(){ shop_list(d) });
}

// EVENTS

function shop_search(d,e){
	e.preventDefault();
	shop_list(d);
}

function shop_list(d){
	d.input.hide();

    $.getJSON(
        '/crm/php/shop/shop',
        {
            shop_list: true,
            search: d.input.val()
        },
        function(list){ shop_list_display(d, list); }
    );
}

function shop_list_display(d, list){
    d.input
    .show()
    .focus();

    if(list.error){
        return createAlertPOPUP(list.error);
    }

    if(Array.isArray(list) && list.length > 0){
        let html = '';
        let lastCategory = null;

        list.forEach(function(item){
            if(item.category !== lastCategory){
                if(lastCategory !== null){
                    html += '</div>';
                }

                html += `<h2>${item.category}</h2>`;
                html += '<div class="shop_items">';

                lastCategory = item.category;
            }

            html += shop_item_HTML(item);
        });

        // Close the last category's container
        html += '</div>';

        $('.shop_list').html(html);
    } else {
        $('.shop_list').html('');
    }
}

// DOWNLOAD

function shop_download_start(el, id, give){
    POPUPconfirm('Download module ?', `Download module ${id}`, function(){
        shop_download(el, id, give);
    })
}

function shop_download(el, id, give){
	el.closest('.popupBox').find('.button').hide();

    $.getJSON(
        '/crm/php/shop/shop',
        {
            shop_download: true,
            id: id,
            give: give
        },
        function(msg){
            if(give === 'modules'){ shop_download_modules(el, id, msg) }
            if(give === 'scripts'){ shop_download_scripts(el, id, msg) }
            if(give === 'content'){ shop_download_content(el, id, msg) }
        }
    );
}

function shop_download_modules(el, id, msg){
    if(msg['error']){ return createAlertPOPUP(msg['error']) }
	shop_download(el, id, 'scripts');
    console.log(msg);
}
function shop_download_scripts(el, id, msg){
    if(msg['error']){ return createAlertPOPUP(msg['error']) }
    shop_download(el, id, 'content');
    console.log(msg);
}
function shop_download_content(el, id, msg){
    el.closest('.popupBox').find('.button').show();
    
    el.closest('.popupBox').find('.button').show();
    if(msg['error']){ return createAlertPOPUP(msg['error']) }
    console.log(msg);
}

// HTML

function shop_item_HTML(item){
    return `
        <div class="shop_item">
            <h3>${item.name}</h3>
            <div class="shop_item_desc">${item.desc}</div>
            <div class="shop_item_price">${item.price}</div>
    		<div class="button buttonBlue" onclick="shop_download_start($(this), ${item.id}, 'modules')">Download</div>
        </div>
    `;
}

function shop_HTML(){
	return `
		<form id="shop">
			<h1>Oktagon MPA Shop</h1>
			<input type="text" placeholder="Search For Templates, Scripts, etc.">
			<div class="shop_list"></div>
			<div class="button buttonGrey" onclick="removePOPUPbox()">${slovar('Close')}</div>
		</form>
	`
}