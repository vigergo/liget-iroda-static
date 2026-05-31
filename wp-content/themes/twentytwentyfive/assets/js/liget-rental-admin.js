(function($) {
	function trimNumber(value) {
		var numeric = parseFloat(String(value).replace(',', '.'));

		if (isNaN(numeric)) {
			return '';
		}

		return String(numeric).replace(/\.0$/, '');
	}

	function formatNumber(value) {
		var normalized = String(value || '').replace(',', '.').trim();

		if (normalized === '' || isNaN(Number(normalized))) {
			return '';
		}

		var parts = normalized.split('.');
		var integer = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
		var decimal = parts[1] || '';

		return decimal ? integer + ',' + decimal : integer;
	}

	function updateGeneratedTitle() {
		var area = trimNumber($('[data-rental-title-part="area"]').val() || '');
		var type = $('[data-rental-title-part="room-type"] option:selected').text();
		var typeValue = $('[data-rental-title-part="room-type"]').val();
		var identifier = $('[data-rental-title-part="identifier"]').val() || '';
		var title = '';

		if (area && typeValue) {
			title = area + ' m2-es ' + type;
		} else if (typeValue) {
			title = 'Kiadó ' + type;
		} else if (area) {
			title = area + ' m2-es kiadó helyiség';
		} else {
			title = 'Az alapterület és a helyiség jellege alapján generálódik.';
		}

		if (identifier.trim()) {
			title += ' - ' + identifier.trim();
		}

		$('#liget-rental-generated-title').text(title);
		$('#liget-rental-generated-identifier').text(identifier.trim());
	}

	function updateNumberOutput(input) {
		var field = $(input);
		var unit = field.data('unit') || '';
		var value = field.val();
		var output = field.closest('.liget-rental-number-wrap').find('.liget-rental-number-output');

		output.text(value !== '' ? formatNumber(value) + ' ' + unit : unit);
	}

	$(document).on('input change', '.liget-rental-number-wrap input[type="number"]', function() {
		updateNumberOutput(this);
		updateGeneratedTitle();
	});

	function updateUtilityAmount(select) {
		var field = $(select).closest('.liget-rental-utility-row').find('.liget-rental-utility-amount');
		var isAmount = $(select).val() === 'monthly_amount';

		field.toggleClass('is-visible', isAmount);
		field.find('input').prop('disabled', !isAmount);
	}

	$(document).on('change', '[data-rental-utility-mode]', function() {
		updateUtilityAmount(this);
	});

	$(document).on('change', '[data-rental-title-part="room-type"]', updateGeneratedTitle);

	$('.liget-rental-number-wrap input[type="number"]').each(function() {
		updateNumberOutput(this);
	});

	$('[data-rental-utility-mode]').each(function() {
		updateUtilityAmount(this);
	});

	updateGeneratedTitle();

	$(document).on('click', '.liget-rental-select-media', function(e) {
		e.preventDefault();

		var field = $(this).closest('.liget-rental-media-field');
		var multiple = field.data('multiple') === '1' || field.data('multiple') === 1;
		var frame = wp.media({
			title: multiple ? 'Galéria képek kiválasztása' : 'Fájl kiválasztása',
			button: { text: multiple ? 'Képek használata' : 'Fájl használata' },
			multiple: multiple ? 'add' : false
		});

		frame.on('select', function() {
			var selection = frame.state().get('selection');
			var ids = [];
			var preview = '';

			selection.each(function(attachment) {
				var item = attachment.toJSON();
				var thumb = item.sizes && item.sizes.thumbnail ? item.sizes.thumbnail.url : item.icon || item.url;

				ids.push(item.id);
				preview += '<span class="liget-rental-media-thumb"><img src="' + thumb + '" alt=""></span>';
			});

			field.find('.liget-rental-media-ids').val(ids.join(','));
			field.find('.liget-rental-media-preview').html(preview || '<span class="liget-rental-empty-media">Nincs kiválasztott fájl.</span>');
		});

		frame.open();
	});

	$(document).on('click', '.liget-rental-clear-media', function(e) {
		e.preventDefault();

		var field = $(this).closest('.liget-rental-media-field');

		field.find('.liget-rental-media-ids').val('');
		field.find('.liget-rental-media-preview').html('<span class="liget-rental-empty-media">Nincs kiválasztott fájl.</span>');
	});
})(jQuery);
