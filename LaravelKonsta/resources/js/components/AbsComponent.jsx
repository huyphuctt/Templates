import React, { Component } from 'react'
import $ from "jquery"
import Utils from '../utils/Utils';
import axios from 'axios';
import CONST from '../utils/Const';
import Select from 'react-select';
import getItems from '../utils/getItems';
import { Button, Segmented } from 'framework7-react';
import { AsyncPaginate } from 'react-select-async-paginate';

class AbsComponent extends Component {
    constructor(props) {
        super(props);
        this.inputs = {};
        this.validates = {};
        this.state = {
            __data__: {
            },
            __params__: {
            },
            __loaded__: false
        }
        this.fileChanged = this.fileChanged.bind(this);
        this.switchChanged = this.switchChanged.bind(this);
        this.dateChanged = this.dateChanged.bind(this);
        this.numberChanged = this.numberChanged.bind(this);
        this.radioChanged = this.radioChanged.bind(this);
        this.checkboxChanged = this.checkboxChanged.bind(this);
        this.selectChanged = this.selectChanged.bind(this);
        this.textChanged = this.textChanged.bind(this);
        this.timeChanged = this.timeChanged.bind(this);
        this.validationKey = {};
    }

    getValidationKey(group) {
        const self = this;
        try {
            if (group === 'undefined' || group === null || group.length === 0) {
                return null;
            }
            if (Object.keys(self.validationKey).includes(group)) {
                self.incValidationKey(group);
            }
            return self.validationKey[group];
        } catch (error) {
            return null;
        }
    }
    incValidationKey(group) {
        const self = this;
        var counter = 0;
        if (Object.keys(self.validationKey).includes(group)) {
            // self.validationKey[group] = 0;
            counter = Utils.intval(self.validationKey[group]);
        }
        counter++;
        self.validationKey[group] = `${counter}_${group}`
    }
    /****
     *
     * 1. render 
     * 2. componentDidMount
     * 3. pageInit
     * 4. pageBeforeIn
     * 5. pageAfterIn     
     * 6. pageBeforeOut
     * 7. pageAfterOut
     * 8. pageReinit
     * 9. render
     */
    render() {
        console.log('render');
    }
    componentDidMount() {
        console.log('componentDidMount');
        const self = this;
        Utils.execute_once('adjust_text_area_height', () => {
            self.adjustTextAreaHeight();
        }, 1000);
    }
    componentWillUnmount() {
    }

    adjustTextAreaHeight() {
        const textareas = document.querySelectorAll("textarea"); // Select all textareas
        textareas.forEach((textarea) => {
            // if textarea has class ignore autosize the ignore it
            if (!textarea.classList.contains('ignore-auto-size')) {
                textarea.style.height = "auto"; // Reset height to recalculate
                textarea.style.height = (8 + textarea.scrollHeight) + "px"; // Set height to fit content
            } else {
                textarea.style.height = "auto"; // Reset height to recalculate
            }
        });
    }

    pageInit(page) {
        console.log('pageInit');
    }
    pageBeforeIn(page) {
        console.log('pageBeforeIn');
    }
    pageAfterIn(page) {
        console.log('pageAfterIn');
    }
    pageBeforeOut(page) {
        console.log('pageBeforeOut');
    }
    pageAfterOut(page) {
        console.log('pageAfterOut');
    }
    pageReinit(page) {
        console.log('pageReinit');
    }

    //custom event 
    customSelectChanged(selected, name, container, index) {
        return false;
    }
    customSwitchChanged(checked, name, container, index) {
        return false;
    }
    customDateChanged(text, name, container, index) {
        return false;
    }
    customTimeChanged(text, name, container, index) {
        return false;
    }
    customSegmentedChanged(checked, name, container, index) {
        return false;
    }
    customTextChanged(text, name, container, index) {
        return false;
    }

    customNumberChanged(value, name, container, idx) {
        return false;
    }
    customRadioChanged(value, name, container, idx) {
        return false;
    }
    customCheckboxChanged(value, name, container, idx) {
        return false;
    }
    initTooltip() {
        // get all elements with data-tooltip class
        // init with the data-tooltip attr
        //destroy all allocated before
        const self = this;
        while (self.tooltips && self.tooltips.length > 0) {
            const tt = self.tooltips.pop();
            if (tt && tt.destroy) {
                tt.destroy();
            }
        }
        self.tooltips = [];
        try {
            var items = document.querySelectorAll('.manual-tooltip');
            items.forEach((item) => {
                const tooltipText = item.getAttribute('data-tooltip');
                if (tooltipText) {
                    var tt = f7.tooltip.create({
                        targetEl: item,
                        text: tooltipText
                    });
                    self.tooltips.push(tt);
                }
            });
        } catch (error) {
        }
    }

    getContainer(root, path) {
        const parsePath = (str) => {
            const regex = /([^[.\]]+)|\[(\d+)\]/g;
            const result = [];
            let match;
            while ((match = regex.exec(str))) {
                result.push(match[1] !== undefined ? match[1] : parseInt(match[2], 10));
            }
            return result;
        };
        const keys = parsePath(path);
        const name = keys[keys.length - 1];
        const idx = typeof name === 'number' ? name : -1;
        let details = root;
        let pathKeys = [];
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            pathKeys.push(typeof key === 'number' ? `[${key}]` : key);
            const nextKey = keys[i + 1];
            if (typeof nextKey === 'number') {
                if (!Array.isArray(details[key])) details[key] = [];
            } else {
                if (typeof details[key] !== 'object' || details[key] === null) {
                    details[key] = {};
                }
            }
            details = details[key];
        }
        const details_path = pathKeys.join('.').replace(/\.\[(\d+)\]/g, (_, n) => `[${n}]`);
        return { details, details_path, name, idx };
    }
    //common event
    dateChanged(e) {
        if (!e || !e.target) return;
        const element = e.target;
        const path = element.name;
        const text = $(element).val();
        const { __params__ } = this.state;
        const { details, details_path, name, idx } = this.getContainer(__params__, path);
        if (!details) return;
        // Update value
        details[name] = text;
        // Allow custom logic to modify details further
        this.customDateChanged(text, name, details, idx);
        // Safely commit the updated details object
        this.setState({ __params__: __params__ });
    }

    textChanged(e) {
        if (!e || !e.target) return;
        const { __params__ } = this.state;
        const element = e.target;
        const path = element.name;
        const text = $(element).val();
        const { details, details_path, name, idx } = this.getContainer(__params__, path);
        if (!details) return;
        details[name] = text;
        this.customTextChanged(text, name, details, idx);
        this.setState({ __params__: __params__ });
    }
    timeChanged(e) {
        if (!e || !e.target) return;
        const self = this;
        const element = e.target;
        const path = element.name;
        const text = $(element).val();
        const { __params__ } = self.state;
        const { details, details_path, name, idx } = self.getContainer(__params__, path);
        if (!details) return;
        details[name] = text;
        self.customTimeChanged(text, name, details, idx);
        this.setState({ __params__: __params__ });
    }
    numberChanged(text, name, values) {
        // const event = window.event;
        // const element = event?.target || null;
        const element = document.getElementsByName(name)[0]; // manually get DOM element
        const max = element ? $(element).data('max') : null;
        const min = element ? $(element).data('min') : null;
        const path = element?.name;
        if (!path) return;
        const { __params__ } = this.state;
        const { details, details_path, name: finalName, idx } = this.getContainer(__params__, path);

        if (!Utils.is_not_null(text) || text.length === 0) {
            text = 0;
        } else {
            if (Utils.str_ends_with(text, '.')) {
                // Allow partial input like '12.' temporarily
                details[finalName] = text;
                this.setState({ __params__: __params__ });
                return;
            } else {
                text = Number(text);
            }
        }
        // Clamp to min/max if specified
        if (Utils.is_not_null(max) && Utils.floatval(text) > max) {
            text = max;
        }
        if (Utils.is_not_null(min) && Utils.floatval(text) < min) {
            text = min;
        }
        // Set final value
        details[finalName] = text;
        // Allow external mutation logic
        this.customNumberChanged(text, finalName, details, idx);
        // Safely update mutated container
        this.setState({ __params__: __params__ });
    }
    radioChanged(e) {
        const self = this;
        const { __params__ } = self.state;
        const element = e.target;
        var text = $(`input:radio[name ='${element.name}']:checked`).val();
        var { details, name, idx } = this.getContainer(__params__, element.name);
        if (details) {
            details[name] = text;
        }
        self.customRadioChanged(text, name, details, idx);
        self.setState({ __params__: __params__ });
    }
    checkboxChanged(e) {
        const self = this;
        const { __params__ } = self.state;
        const element = e.target;
        var checked = element.checked;
        const { details, details_path, name, idx } = this.getContainer(__params__, element.name);
        if (details) {
            details[name] = checked;
        }
        self.customCheckboxChanged(checked, name, details, idx);
        self.setState({ __params__: __params__ });
    }
    switchChanged(path_name, checked) {
        const self = this;
        const { __params__ } = self.state;
        if (path_name && path_name.length > 0) {
            const { details, details_path, name, idx } = this.getContainer(__params__, path_name);
            details[name] = checked;
            self.customSwitchChanged(name, checked, details, idx);
            self.incValidationKey(path_name);
            self.setState({ __params__: __params__ });
        }
    }
    segmentedChanged(path_name, value) {
        const self = this;
        const { __params__ } = self.state;
        var { details, name, idx } = this.getContainer(__params__, path_name);
        details[name] = value;
        self.customSegmentedChanged(name, value, details, idx);
        self.setState({ __params__: __params__ });
    }
    selectChanged(selected, actionMeta) {
        const self = this;
        const { __params__ } = self.state;
        const { details, details_path, name, idx } = this.getContainer(__params__, actionMeta.name);
        details[name] = selected;
        self.customSelectChanged(selected, name, details, idx);
        self.setState({ __params__: __params__ });
    }
    fileChanged(event) {
        const self = this;
        const { __params__ } = self.state;
        var name = event.target.name;
        if (!Utils.isset(__params__, 'files')) {
            __params__['files'] = {};
        }
        if (event.target.files.length > 0) {
            if (!Utils.isset(__params__['files'], name)) {
                __params__['files'][name] = [];
            }
            __params__['files'][name].push(event.target.files[0]);
        }
        self.setState({ __params__: __params__ });
    };

    addValidate(name, validateObj) {
        if (!validateObj.type) {
            validateObj.type = 'is_null_empty';
        }
        this.validates[name] = validateObj;
    }

    addInput(ele, name = null, validateObj = null) {
        var input = null;
        try {
            var validate = ele.el && ele.el.dataset ? ele.el.dataset.validate : null; // Access the data-validate attribute
            if (validate) {
                validateObj = JSON.parse(validate); // Parse it to get the object
            }
            if (ele.el) {
                const inputs = ele.el.querySelectorAll('input, select, textarea');
                if (inputs.length > 0) {
                    input = inputs[0];
                }
            } else {
                input = ele;
            }
        } catch (error) {

        }
        if (input) {
            if (!name) {
                name = input.name;
            }
            this.inputs[name] = input;
            if (validateObj) {
                this.addValidate(name, validateObj);
            }
        }
    }
    setFocus(input) {
        if (this.inputs[input]) {
            this.inputs[input].focus();
        }
    }

    getAppDetails() {
        const self = this;
        return self.props.app;
    }
    getModule() {
        const self = this;
        const appDetails = self.props.app;
        var module = '';
        if (appDetails && appDetails.query && appDetails.query.modules && appDetails.query.modules.length > 0) {
            module = appDetails.query.modules[0];
        }
        return module;

    }
    getPage() {
        const self = this;
        const appDetails = self.props.app;
        var page = '';
        if (appDetails && appDetails.query) {
            page = appDetails.query.page;
        }
        return page;
    }

    reloadPage(options = {}) {
        if (this.parent && typeof this.parent.reloadPage === 'function') {
            this.parent.reloadPage(options);
        }
    }
    showSessionExpired() {
        // TODO
        Utils.show_alert('Your session has been ended', () => {
            window.location.reload();
        });
    }
    async fetch(params, cb = null) {
        const self = this;
        const body = Utils.form_data(params);
        let fetchResponse = await axios.post(CONST._API_, body, {
            timeout: 1000 * 180,
            headers: {
                'Content-Type': 'application/json',
            }
        }).then(function (response) {
            return response;
        }).catch(function (error) {
            if (error.status === 401) {
                return { err: CONST._ERR_EXPIRED_, data: '' };
            } else {
                return { err: CONST._ERR_ERROR_, msg: 'There was an error while processing the request. Please try again later.', data: '' };
            }
        });
        if (fetchResponse && fetchResponse.data) {
            const data = fetchResponse.data;
            if (cb) {
                cb(data, params);
            }
        } else {
            if (cb) {
                cb(null, params);
            }
        }
    }
    async getItem(cb) {
        const self = this;
        const { options,
            __item_type__,
            __sub_type__,
            __action__,
            __id__,
            __additionals__,
            __conditions__,
            __withs__ } = self.state;
        if (__action__) {
            options.action = __action__;
        } else {
            options.action = CONST._ACTION_GET_ITEM_;
        }
        if (__item_type__) {
            options.item_type = __item_type__;
        }
        if (__sub_type__) {
            options.sub_type = __sub_type__;
        }
        if (__additionals__) {
            options.additionals = __additionals__;
        }
        if (__conditions__) {
            options.conditions = __conditions__;
        }
        if (__withs__) {
            options.withs = __withs__;
        }
        if (__id__) {
            options.id = __id__;
        }
        Utils.show_progress('Loading...');
        self.fetch(options, (data, params) => {
            Utils.hide_progress();
            if (data) {
                if (data.err === CONST._ERR_EXPIRED_) {
                    // TODO: show expire layer and force to go to login page
                    self.showSessionExpired()
                } else if (data.err === CONST._ERR_SUCCESS_) {

                    if (cb) {
                        cb(data.data.item, data.data.extras);
                    } else {
                        self.setState({ __params__: data.data, __loaded__: true });
                    }
                }
            } else {
                Utils.toastify("There was an error while processing the request. Please try again later", CONST._ERR_ERROR_);
                self.close();
            }
        });
    }

    customValidation(key, ele) {
    }

    customValidateForm() {
        return null;
    }


    validateForm() {
        const self = this;
        var { __params__ } = self.state;
        var msg = '';
        var focus_key = ''
        var valid = true;
        for (const key in self.validates) {
            if (valid === true) {
                var ele = self.validates[key];
                var val = Utils.get_field_by_path(__params__, key);
                msg = ele.msg;
                focus_key = key;
                if (ele.type === 'custom') {
                    var custom = self.customValidation(key, ele);
                    msg = custom.msg;
                    valid = custom.valid;
                    focus_key = custom.focus_key;
                } else if (typeof Utils[ele.type] === 'function') {
                    if (Utils[ele.type](val)) {
                        valid = false;
                    }
                }
            }
        }
        if (valid === false) {
            Utils.toastify(msg);
            self.setFocus(focus_key); return false;
        }
        var customValidateResult = self.customValidateForm();
        if (customValidateResult) {
            Utils.toastify(customValidateResult.msg);
            self.setFocus(customValidateResult.focus_key); return false;
        }
        return true;
    }
    reloadApp() {
        window.location.reload(true);
    }
    options(params) {
        return params;
    }
    signOut() {
        window.location.href = '/auth/signout.html';
    }
    async browseFile(accept, cb) {
        let input = document.createElement('input');
        input.type = 'file';
        // input.accept = '.xlsxl;.xls;csv;.odt';
        input.accept = accept;
        input.onchange = _ => {
            let files = Array.from(input.files);
            if (files.length > 0) {
                if (cb) {
                    cb(files[0]);
                }
            }
        }
        input.click();
    }

    async approveItem(item_id, item_type, data = null) {
        const self = this;
        return self.processItem(CONST._ACTION_APPROVE_ITEM_, item_id, item_type, data);
    }
    async onAddItem(item_type) {
    }
    async rejectItem(item_id, item_type, data = null) {
        const self = this;
        return self.processItem(CONST._ACTION_REJECT_ITEM_, item_id, item_type, data);
    }
    async returnItem(item_id, item_type, data = null) {
        const self = this;
        return self.processItem(CONST._ACTION_RETURN_ITEM_, item_id, item_type, data);
    }

    renderInput(inputComponent) {
        return (
            <table className="w-full">
                <tbody>
                    <tr>
                        <td width="100%">
                            {inputComponent}
                        </td>
                    </tr>
                </tbody>
            </table>
        );
    };
    renderOneThirdGroups(defaultColumns, labelComponent, ...inputComponents) {
        return this.renderGroups(defaultColumns, 34, labelComponent, ...inputComponents);
    }
    renderOneHalfGroups(defaultColumns, labelComponent, ...inputComponents) {
        return this.renderGroups(defaultColumns, 50, labelComponent, ...inputComponents);
    }
    renderGroups(defaultColumns, labelPercent, labelComponent, ...inputComponents) {
        const totalColumns = defaultColumns; // Total expected columns including the label
        const label_percent = labelComponent ? labelPercent : 0;
        const inputColumns = inputComponents.length;
        const input_percent = ((100 - label_percent) / inputColumns).toFixed(2); // Base width for each input
        const remainingColumns = labelComponent ? (totalColumns - 1 - inputColumns) : (totalColumns - inputColumns); // Remaining empty columns
        if (labelComponent) {
            return (
                <tr className="form">
                    <td width={`${label_percent}%`}>{labelComponent}</td>
                    {inputComponents.map((inputComponent, index) => {
                        if (index === inputComponents.length - 1 && remainingColumns > 1) {
                            return <td
                                key={index}
                                width={`${input_percent}%`}
                                colSpan={remainingColumns}
                            >{inputComponent}</td>
                        } else {
                            return <td
                                key={index}
                                width={`${input_percent}%`}
                            >{inputComponent}</td>
                        }
                    })}
                </tr>
            );
        } else {
            return (
                <tr className="form">
                    {inputComponents.map((inputComponent, index) => {
                        if (index === inputComponents.length - 1 && remainingColumns > 1) {
                            return <td
                                key={index}
                                width={`${input_percent}%`}
                                colSpan={remainingColumns}
                            >{inputComponent}</td>
                        } else {
                            return <td
                                key={index}
                                width={`${input_percent}%`}
                            >{inputComponent}</td>
                        }
                    })}
                </tr>
            );
        }
    }

    groupLabel(attrs) {
        if (attrs.label) return <span className={`form-label ${attrs.required ? 'required' : ''}`}>{attrs.label}</span>
        return null
    }
    asyncPaginateControl(attrs) {
        const self = this;
        if (attrs.readOnly && attrs.value) {
            return self.inputControl({ columns: 3, label: attrs.label, readOnly: attrs.readOnly, required: attrs.required, value: attrs.value.label });
        } else {
            return <AsyncPaginate
                additional={attrs.additional}
                components={attrs.components}
                debounceTimeout={200}
                isMulti={attrs.isMulti}
                isDisabled={attrs.readOnly && !self.isPrinting()}
                isClearable={attrs.isClearable ?? true}
                key={attrs.key}
                loadOptions={getItems}
                menuPortalTarget={document.getElementById('select-container')}
                menuPosition='fixed'
                name={attrs.name}
                onChange={attrs.onChange ?? self.selectChanged}
                placeholder={attrs.placeholder}
                selectRef={attrs.ref}
                styles={{
                    multiValue: (base, state) => { return state.data.isFixed ? { ...base, backgroundColor: '#d1e7dd', color: '#0f5132' } : base; },
                    multiValueLabel: (base, state) => { return state.data.isFixed ? { ...base, color: '#0f5132' } : base; },
                    multiValueRemove: (base, state) => { return state.data.isFixed ? { ...base, color: '#0f5132', display: 'none' } : base; }
                }}
                value={attrs.value}
            />
        }
    }
    currencyInputControl(attrs) {
        const self = this;
        return <div className="input-group">
            <CurrencyInput
                className='form-control'
                data-type='number'
                intlConfig={{ locale: 'en-US' }}
                maxLength={attrs.maxLength}
                allowNegativeValue={attrs.allowNegativeValue}
                name={attrs.name}
                value={attrs.value}
                placeholder={attrs.placeholder}
                disabled={attrs.readOnly && !self.isPrinting()}
                decimalsLimit={attrs.decimalsLimit}
                decimalScale={attrs.decimalScale}
                allowDecimals={attrs.decimalsLimit > 0}
            />
            <div className="input-group-append">
                <div className="input-group-text">{attrs.currency}</div>
            </div>
        </div>
    }
    dateTimePickerControl(attrs) {
        return <div className="input-group">
            <input
                id={attrs.name}
                className="form-control"
                type={attrs.type || 'date'}
                min={attrs.min}
                max={attrs.max}
                name={attrs.name}
                defaultValue={attrs.defaultValue}
                readOnly={attrs.readOnly}
                value={attrs.value || ''} // Handle uncontrolled input warning
                onChange={attrs.onChange}
                // step={1800} // Default step to 30 minutes
                ref={(input) => {
                    if (input && attrs.ref) {
                        attrs.ref(input);
                    }
                }}
            />
        </div>
    }
    //render controls
    inputControl(attrs = { name: '', value: '', placeholder: '', readOnly: false, validation: null, ref: null }) {
        const self = this;
        return <div className="input-group w-full"><input
            className="form-control w-full"
            data-validate={attrs.validation ? JSON.stringify(attrs.validation) : 'null'}
            key={self.getValidationKey(attrs.name)}
            name={attrs.name}
            onChange={attrs.readOnly ? null : self.textChanged}
            placeholder={attrs.placeholder}
            readOnly={attrs.readOnly && !self.isPrinting()}
            type="text"
            value={attrs.value} ref={attrs.ref} /></div>
    }
    labelControl(attrs) {
        return <div className="input-group w-full"><p className={`p-0 m-0 w-full ${attrs.cls ? attrs.cls : ''}`}>{attrs.value}</p></div>;
    }
    linkControl(attrs) {
        return <Link className="text-info external" href={attrs.href} target="_blank">{attrs.value}</Link>;
    }
    numberControl(attrs) {
        const self = this;
        return <div className="input-group w-full">
            <CurrencyInput
                intlConfig={{ locale: 'en-US' }}
                readOnly={attrs.readOnly && !self.isPrinting()}
                name={attrs.name}
                value={attrs.value}
                maxLength={attrs.decimalMaxLength}
                className='form-control'
                data-type={'number'}
                onValueChange={attrs.readOnly ? null : self.numberChanged}
                disabled={attrs.readOnly && !self.isPrinting()}
                decimalsLimit={attrs.decimalsLimit}
                decimalSeparator='.'
                decimalScale={attrs.decimalScale}
                allowDecimals={attrs.decimalsLimit > 0}
                ref={attrs.ref}
            />
            <div className="input-group-append">
                <div className="input-group-text">{attrs.groupAppend}</div>
            </div>
            {/*  */}
        </div >
    }
    segmentedControl(attrs) {
        const self = this;
        return <div className="input-group"><Segmented strong
            className="m-1 w-fit-content"
            key={self.getValidationKey(attrs.name)} >
            {attrs.readOnly ? <>
                <Button disabled active className={!attrs.value ? 'negative' : 'positive'}>{attrs.value ? 'Yes' : 'No'}</Button></> :
                <>
                    <Button active={attrs.value} onClick={(e) => { e.preventDefault(); self.switchChanged(attrs.name, true) }}>Yes</Button>
                    <Button active={!attrs.value} onClick={(e) => { e.preventDefault(); self.switchChanged(attrs.name, false) }}>No</Button>
                </>}
        </Segmented>
        </div>;
    }
    selectControl(attrs = {
        key: null,
        label: '',
        value: '',
        placeholder: "",
        name: '',
        readOnly: false,
        options: null,
        ref: null
    }) {
        const self = this;
        if (attrs.readOnly && attrs.value) {
            return self.inputControl({ columns: 3, label: attrs.label, readOnly: attrs.readOnly, required: attrs.required, value: attrs.value.label });
        } else {
            return <Select
                debounceTimeout={200}
                isDisabled={attrs.readOnly && !self.isPrinting()}
                isClearable={true}
                key={attrs.key}
                loadOptions={getItems}
                menuPortalTarget={document.getElementById('select-container')}
                menuPosition='fixed'
                name={attrs.name}
                onChange={attrs.onChange ?? self.selectChanged}
                options={attrs.options}
                placeholder={attrs.placeholder}
                selectRef={attrs.ref}
                value={attrs.value}
            />;
        }
    }
    textareaControl(attrs) {
        const self = this;
        return <textarea
            type="textarea"
            className='form-control'
            placeholder={attrs.placeholder}
            name={attrs.name}
            readOnly={attrs.readOnly && !self.isPrinting()}
            data-validate={JSON.stringify(attrs.validate)}
            ref={attrs.ref}
            value={attrs.value}
            onChange={self.textChanged} />;
    }
    preloaderPage(color = 'green') {
        return <Page>
            <Preloader size={42} color={color} style={{
                position: 'relative',
                top: '50%',
                left: '50%'
            }} />
        </Page>
    }
    async deleteItem(options, cb = null) {
        const self = this;
        f7.dialog.confirm('Are you sure you want to delete this item?', () => {
            self.fetch(options, (data) => {
                // Utils.hide_progress();
                if (cb) {
                    cb(data);
                } else {
                    if (data) {
                        if (data.err === CONST._ERR_EXPIRED_) {
                            // TODO: show expire layer and force to go to login page
                            self.showSessionExpired()
                        } else if (data.err === CONST._ERR_SUCCESS_) {
                            //do nothing
                        }
                    } else {
                        Utils.toastify("There was an error while processing the request. Please try again later", CONST._ERR_ERROR_);
                    }
                }
            });
        });
    }
}
export default AbsComponent;