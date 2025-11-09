const serverURL = `http://localhost:3000`;
tippy('[data-tippy-content]');


//загрузка данных с сервера
async function serverLoad(searchString) {
    // let response = await fetch(`${serverURL}/api/clients${searchString ? `?search=${searchString}` : ''}`, {
    let response = await fetch(`${serverURL}/api/clients${searchString ? `/${searchString}` : ''}`, {
        method: "GET",
        headers: { 'Content-Type' : 'application/json'},
    })
    let data = await response.json();
    return data.map(elem => {
        return {
            ...elem,
            createdAt: new Date(elem.createdAt),
            updatedAt: new Date(elem.updatedAt)
        };
    })
}

//удаление из сервера
async function serverDelete(id) {
    let response = await fetch(`${serverURL}/api/clients/${id}`, {
        method: "DELETE",
    })
    let data = await response.json()
    return data
}

//добавить данные на сервер
async function serverAdd(obj) {
    let response = await fetch(`${serverURL}/api/clients`, {
        method: "POST",
        body: JSON.stringify(obj),
        headers: { 'Content-Type' : 'application/json'},
    })

    let data = await response.json()
    return data
};

//перезапись данных на сервер
async function serverPatch(id, obj) {
    let response = await fetch(`${serverURL}/api/clients/${id}`, {
        method: "PATCH",
        body: JSON.stringify(obj),
        headers: { 'Content-Type' : 'application/json'},
    })
    let data = await response.json()
    return data
}

function validation(form) {
    let result = true;

    function removeError(input) {
        if(input.classList.contains('error')) {
            form.querySelector('.error-label').remove();
            input.classList.remove('error');
        }
    }

    function createErrorFio(input) {
        input.classList.add('error');

        const errorLabel = document.createElement('span');
        errorLabel.classList.add('error-label');
        // const inpPlaceholder = input.placeholder;
        // const inputLabel = inpPlaceholder.firstChild.textContent.replace('*', '');
        errorLabel.textContent = `"${input.placeholder}" `;
        form.querySelector('.error-label-wrap').append(errorLabel);
        form.querySelector('.error-label-wrap').style.marginBottom = '9px';
        form.querySelector('.btn-add-client-contacts').style.marginBottom = '8px';
    }
    
    const errorText = document.createElement('span');
    errorText.textContent = `Ошибка: не заполнено поле`;
    errorText.classList.add('error-label'); 
    form.querySelector('.error-label-wrap').append(errorText)
    

    form.querySelectorAll('.input-form').forEach(input => {
        removeError(input);
        if (input.dataset.required == 'true') {
            removeError(input);
            if (input.value == '') {
                createErrorFio(input);
                result = false
                }
        }
       
    })
    return result
}

let clients = await serverLoad();

let $table =  document.getElementById('table'),
    $mainTitle = document.querySelector('.main-title'),
    $clientsList = document.getElementById('contact_list'),
    clientsHead = document.querySelectorAll('.contact_head th'),
    clientCart = document.getElementById('client-cart'),
    buttonMain = document.getElementById('btn-add-client'),
    btnGroup = document.querySelector('.btn-group'),
    btnChoices = document.querySelector('.btn-choices');


let btnCartContacts = document.querySelector('.btn-add-client-contacts'),
    modalClose = document.querySelector('.modal_close');

    let count = 0;
    const step = 10;

//форматирование даты и времени 
let formatDate = (date) => {
    let yyyy = date.getFullYear();
    let mm = date.getMonth() + 1;
    let dd = date.getDate();
    if (dd < 10) dd = '0' + dd;
    if (mm < 10) mm = '0' + mm;

    return dd + '.' + mm + '.' + yyyy;
}
let formatTime = (date) => {
    let hh = date.getHours();
    let mm = date.getMinutes();
    if (hh < 10) hh = '0' + hh;
    if (mm < 10) mm = '0' + mm;

    return `${hh}:${mm}`;
}
//доп паддинг для кнопки Добавить контакт
let styleCartRemove = () => {
    btnCartContacts.style.paddingBottom = "8px";
    btnCartContacts.style.paddingTop = "8px";
}
let styleCartAdd = () => {
    btnCartContacts.style.paddingBottom = "25px";
    btnCartContacts.style.paddingTop = "25px";
}
//очистка формы
let clearForm = () => {
    // cartForm.reset();
    const selects = document.querySelectorAll('#selectWrap')
    selects.forEach(el => {
        el.remove();
    })
    // styleCartRemove();
    hideCover();
    clientCart.classList.contains('modal-show') ? clientCart.classList.remove('modal-show') : clientCart.classList.add('modal-show');
}

let column = 'id',
    colDir = true;
let notice;

function clientCartShow() {
    clientCart.style.display == 'block' ? clientCart.style.display = "none" : clientCart.style.display = "block";
}

const addChoice = () => {
    const elements = document.querySelectorAll('.js-choice');
    elements.forEach(el => {
        const choices = new Choices(el, {
            searchEnabled: false,
            itemSelectText: '',
            shouldSort: false,
        });
    })
}
//кнопка закрытия окна
const createModalClose = () => {
    let $btnClose = document.createElement('button');
    $btnClose.classList.add('modal_close');
    $btnClose.innerHTML = 
    `<svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M16.2333 1.73333L15.2666 0.766664L8.49991 7.53336L1.73324 0.766696L0.766576 1.73336L7.53324 8.50003L0.766603 15.2667L1.73327 16.2333L8.49991 9.46669L15.2666 16.2334L16.2332 15.2667L9.46657 8.50003L16.2333 1.73333Z" fill="#B0B0B0"/>
    </svg>`;
    return $btnClose;
};

// уведомление об удалении клиента
const modalNotice = () => {
    let $divModal = document.createElement('div'),
        $titleModal = document.createElement('h3'),
        $textModal = document.createElement('p'),
        $btnMainModal = document.createElement('button'),
        $btnCancelModal = document.createElement('button');

        $titleModal.textContent = 'Удалить клиента';
        $textModal.textContent = 'Вы действительно хотите удалить данного клиента?';
        $btnMainModal.textContent = 'Удалить';
        $btnCancelModal.textContent = 'Отмена';

        $divModal.classList.add('modal_wrap');
        $titleModal.classList.add('modal_title');
        $textModal.classList.add('modal_text');
        $btnMainModal.classList.add('modal_btn-main');
        $btnCancelModal.classList.add('modal_btn');
        $btnMainModal.setAttribute('id', 'modalMainBtn');
        $btnCancelModal.setAttribute('id', 'modalCancelBtn');

        $divModal.append($titleModal, $textModal, $btnMainModal, $btnCancelModal, createModalClose());
        
        document.getElementById('modal-cart').appendChild($divModal);
        document.querySelector('.modal_close').classList.add('modal_close_abs');
        

        document.querySelector('.modal_close').addEventListener('click', (e) => {
            e.preventDefault();
            hideCover();
            $divModal.remove();
            document.getElementById('modal-cart').classList.remove('modal-show');

            if(!clientCart.classList.contains('modal-show')) {
                document.querySelector('.add-client').remove();
                document.querySelector('.title_wrap').remove();
            }

            
        })
        

        return {
            $divModal,
            $btnMainModal, 
            $btnCancelModal,
            createModalClose,
        };
}

function createForm() {
    let $divContent = document.createElement('div'),
        $divTitle = document.createElement('div'),
        $h2Title = document.createElement('h2'),
        $clientForm = document.createElement('form'),
        $divInpSurname = document.createElement('div'),
        $labelInpSurname = document.createElement('label'),
        $inpSurname = document.createElement('input'),
        $divInpName = document.createElement('div'),
        $labelInpName = document.createElement('label'),
        $inpName = document.createElement('input'),
        $divInpLastname = document.createElement('div'),
        $labelInpLastname = document.createElement('label'),
        $inpLastname = document.createElement('input'),
        $divBtnGroup = document.createElement('div'),
        $divBtnChoices = document.createElement('div'),
        $divErrorLabel = document.createElement('div'),
        $btnAddClient = document.createElement('button'),
        $btnSvg = document.createElement('span'),
        $btnClientSave = document.createElement('button'),
        $btnClientDelete = document.createElement('button');

    //пишем классы, айди присваиваем по функциям - 2 формы
    $divContent.classList.add('div-content');
    $divTitle.classList.add('title_wrap');
    $h2Title.classList.add('secondary-title');
    $clientForm.classList.add('add-client');
    $divInpSurname.classList.add('input-wrap');
    $divInpName.classList.add('input-wrap');
    $divInpLastname.classList.add('input-wrap');
    $divInpSurname.classList.add('flex');
    $divInpName.classList.add('flex');
    $divInpLastname.classList.add('flex');
    $inpSurname.classList.add('input-form');
    $inpName.classList.add('input-form');
    $inpLastname.classList.add('input-form');
    $divBtnGroup.classList.add('btn-group');
    $divBtnGroup.classList.add('flex');
    $divBtnChoices.classList.add('btn-choices');
    $btnAddClient.classList.add('btn-add-client-contacts');
    $btnClientSave.classList.add('btn-save');
    $btnClientDelete.classList.add('btn-cancel');
    $divErrorLabel.classList.add('error-label-wrap')

    // $labelInpSurname.innerHTML = ``;
    // $labelInpName.innerHTML = ``;
    // $labelInpLastname.textContent = ``;
    $btnAddClient.innerHTML = `Добавить контакт`;
    $btnClientSave.textContent = 'Сохранить';
    $btnClientDelete.textContent = 'Отмена';

    $labelInpSurname.classList.add('labelInp');
    $labelInpName.classList.add('labelInp');
    $labelInpLastname.classList.add('labelInp');
    $labelInpSurname.classList.add('labelSurname');
    $labelInpName.classList.add('labelName');
    $labelInpLastname.classList.add('labelLastname');
    $inpSurname.setAttribute('id','surname');
    $inpSurname.setAttribute('data-required','true');
    $inpSurname.setAttribute('required', '');
    $inpSurname.placeholder = `Фамилия`;
    $inpName.setAttribute('id','name');
    $inpName.setAttribute('data-required','true');
    $inpName.setAttribute('required', '');
    $inpName.placeholder = `Имя`;
    $inpLastname.setAttribute('id','lastname');
    $inpLastname.placeholder = `Отчество`;

    $divTitle.append($h2Title);
    $divInpSurname.append($labelInpSurname, $inpSurname);
    $divInpName.append($labelInpName, $inpName);
    $divInpLastname.append($labelInpLastname, $inpLastname);
    $btnAddClient.append($btnSvg);
    $divBtnGroup.append($divBtnChoices, $btnAddClient, $divErrorLabel, $btnClientSave, $btnClientDelete);
    $clientForm.append($divInpSurname, $divInpName, $divInpLastname, $divBtnGroup);

    $inpSurname.addEventListener('input', (e) => {
        e.preventDefault();
        (!$inpSurname.value) ? $labelInpSurname.innerHTML = `` : $labelInpSurname.innerHTML = `Фамилия<span class="inpTypogr">*</span>`;
    })
    $inpName.addEventListener('input', (e) => {
        e.preventDefault();
        (!$inpName.value) ? $labelInpName.innerHTML = `` : $labelInpName.innerHTML = `Имя<span class="inpTypogr">*</span>`;
    })
    $inpLastname.addEventListener('input', (e) => {
        e.preventDefault();
        (!$inpLastname.value) ? $labelInpLastname.innerHTML = `` : $labelInpLastname.innerHTML = `Отчество`;
    })

    document.getElementById('client-cart').append($divTitle, $clientForm);
    return {
        $divTitle, $clientForm
    }
}

//создание строчки клиента
function $createClient(obj) {
    let $trClientLine = document.createElement('tr'),
        $tdId = document.createElement('td'),
        $tdFIO = document.createElement('td'),
        $tdCreatedAt = document.createElement('td'),
        $divTimeCreatedAt = document.createElement('div'),
        $tdUpdatedAt = document.createElement('td'),
        $divTimeUpdatedAt = document.createElement('div'),
        $tdContacts = document.createElement('td'),
        $tdButtonGroup = document.createElement('td'),
        $tdButtonChange = document.createElement('button'),
        $tdButtonDelete = document.createElement('button');

        $tdId.textContent = obj.id;
        $tdFIO.textContent = `${obj.surname} ${obj.name} ${obj.lastName}`;
        $tdCreatedAt.textContent = `${formatDate(new Date(obj.createdAt))}` ;
        $divTimeCreatedAt.textContent = `${formatTime(new Date(obj.createdAt))}`;
        $tdUpdatedAt.textContent = `${formatDate(new Date(obj.updatedAt))}`;
        $divTimeUpdatedAt.textContent = `${formatTime(new Date(obj.updatedAt))}`;
        $tdButtonChange.textContent  = 'Изменить';
        $tdButtonDelete.textContent  = 'Удалить';

        $trClientLine.classList.add('tr_Line')
        $tdContacts.setAttribute('id', 'contacts');
        $tdId.classList.add('td_IdCell');
        $tdFIO.classList.add('td_FioCell');
        $tdCreatedAt.classList.add('td_Date');
        $tdUpdatedAt.classList.add('td_Date');
        $tdContacts.classList.add('td_Contacts');
        $tdButtonGroup.classList.add('td_Buttons');
        $divTimeCreatedAt.classList.add('td_Time');
        $divTimeUpdatedAt.classList.add('td_Time');
        $tdButtonChange.setAttribute('id','but_change');
        $tdButtonDelete.setAttribute('id','but_delete');

        //изменение контакта
        $tdButtonChange.addEventListener('click', async () => {
            showCover();
            clientCart.classList.add('modal-show');
            createForm();

            //шапка формы
            document.querySelector('.secondary-title').textContent = 'Изменить данные';
            let clientId = document.createElement('span');
            clientId.classList.add('client_id')
            clientId.textContent = 'ID:' +  obj.id;
            document.querySelector('.title_wrap').append(clientId, createModalClose());

            //кнопки
            document.querySelector('.modal_close').setAttribute('id', 'btnChangedClientClose');
            document.querySelector('.btn-add-client-contacts').setAttribute('id', 'btnChangedClientAddContacts');
            document.querySelector('.btn-save').setAttribute('id', 'btnChangedClientSave');
            document.querySelector('.btn-save').setAttribute('type', 'submit');
            document.querySelector('.btn-cancel').setAttribute('id', 'btnChangedClientCancel');
            let $btnClientDelete = document.getElementById('btnChangedClientCancel');
            $btnClientDelete.textContent = 'Удалить клиента';

            document.querySelector('.add-client').setAttribute('id', 'formChangedClient');
            btnCartContacts = document.getElementById('btnChangedClientAddContacts');
            styleCartRemove();

            document.querySelector('.labelSurname').innerHTML = `Фамилия<span class="inpTypogr">*</span>`;
            document.querySelector('.labelName').innerHTML = `Имя<span class="inpTypogr">*</span>`;
            document.querySelector('.labelLastname').textContent = `Отчество`;
        
            //заполнение формы данными по клиенту
            const formElem = document.getElementById('formChangedClient');
            formElem.surname.value = `${obj.surname}`;
            formElem.name.value = `${obj.name}`;
            formElem.lastname.value = `${obj.lastName}`;

            if (obj.contacts) {
                obj.contacts.forEach(el => {
                    createSelectContact(el)
                    styleCartAdd();});
                addChoice();
            }

             //при нажатии на крест
             document.getElementById('btnChangedClientClose').addEventListener('click', clientCloseCart)
            function clientCloseCart(e) {
                e.preventDefault();
                clearForm();
                document.querySelector('.add-client').remove();
                document.querySelector('.title_wrap').remove();
            }

            if(obj.contacts.length >= step) btnCartContacts.hidden = true;

            //add contacts
            document.getElementById('btnChangedClientAddContacts').addEventListener('click', (e) => {
                e.preventDefault();
                count = [...document.querySelectorAll('#selectWrap')].length;
                count++;
                createSelectContact();
                styleCartAdd();
                addChoice();

                document.querySelectorAll('#selectWrap').forEach(elem => {
                    elem.style.paddingBottom = "15px";
                })
                if(count < 10) {
                    document.querySelector('.btn-choices').lastElementChild.style.paddingBottom = "0px";
                } else {
                    document.getElementById('btnChangedClientAddContacts').style.display = 'none';
                    document.querySelector('.btn-choices').lastElementChild.style.paddingBottom = "25px";
                    document.querySelector('.btn-choices').style.marginBottom = "25px";
                };
            })

            //submit
            document.getElementById('formChangedClient').addEventListener('submit', formChangedSubmit);

            async function formChangedSubmit(e) {
                e.preventDefault();
                //при ошибке в создании контактов выйдем из функции 
                if(!createArrContacts()) {
                    return
                }

                await serverPatch(obj.id, 
                    {...obj,
                    surname:formElem.surname.value,
                    name: formElem.name.value,
                    lastName: formElem.lastname.value,
                    contacts: createArrContacts(),
                    
                });
                clients = await serverLoad();
                render(clients);
                clearForm();
                document.querySelector('.add-client').remove();
                document.querySelector('.title_wrap').remove();
            }

            //удаление клиента
            $btnClientDelete.addEventListener('click', (e) => {
                e.preventDefault();
                clientCart.classList.remove('modal-show');
                document.getElementById('btnChangedClientClose').remove();//убирает и обработчик события
                modalNotice(); 
                document.getElementById('modal-cart').classList.add('modal-show');
                document.querySelector('.modal_wrap').classList.add('modal-open');

                //Удаление
                document.getElementById('modalMainBtn').addEventListener('click', async () => {
                    hideCover();
                    document.getElementById('modal-cart').classList.remove('modal-show');
                    document.querySelector('.modal_wrap').remove();
                    document.querySelector('.add-client').remove();
                    document.querySelector('.title_wrap').remove();
                    await serverDelete(obj.id);
                    $trClientLine.remove();
                    clients = await serverLoad();
                })
                //если нажата Отмена
                document.getElementById('modalCancelBtn').addEventListener('click', (e) => {
                    e.preventDefault();
                    document.querySelector('.modal_wrap').remove();
                    document.getElementById('modal-cart').classList.remove('modal-show');
                    clientCart.classList.add('modal-show')
                    document.querySelector('.title_wrap').append(createModalClose());
                    document.querySelector('.modal_close').setAttribute('id', 'btnChangedClientClose');
                    document.getElementById('btnChangedClientClose').addEventListener('click', clientCloseCart);
                })
                
            });
            clients = await serverLoad(obj.id);
        });

        $tdContacts.append(getObjIcon(obj.contacts));
        $tdCreatedAt.append($divTimeCreatedAt);
        $tdUpdatedAt.append($divTimeUpdatedAt);
        $tdButtonGroup.append($tdButtonChange, $tdButtonDelete);
        $trClientLine.append($tdId, $tdFIO, $tdCreatedAt, $tdUpdatedAt, $tdContacts, $tdButtonGroup);

        // удаление клиента с главной таблицы
        $tdButtonDelete.addEventListener('click', async function(){
            showCover();
            modalNotice(); 
            
            document.getElementById('modal-cart').classList.add('modal-show');
            document.querySelector('.modal_wrap').classList.add('modal-open');
            //Удаление
            document.getElementById('modalMainBtn').addEventListener('click', async () => {
                hideCover();
                document.querySelector('.modal_wrap').remove();
                document.getElementById('modal-cart').classList.remove('modal-show');
                await serverDelete(obj.id); 
                $trClientLine.remove();
                clients = await serverLoad();
            })
            //если нажата Отмена
            document.getElementById('modalCancelBtn').addEventListener('click', () => {
                hideCover();
                document.querySelector('.modal_wrap').remove();
                document.getElementById('modal-cart').classList.remove('modal-show');
            })
        })

        return $trClientLine;
}

//фильтрация
function filterClients(arr, prop, value) {
    return arr.filter(function(person) {
        if(String(person[prop]).toLowerCase().includes(value.trim())) return true;
    });
}
//отрисовка таблицы
function render(arr) {

    //подготовка
    $clientsList.innerHTML = '';
    let clientsCopy = [...clients];
    for (const client of clientsCopy) {
        client.fio = `${client.surname} ${client.name} ${client.lastName}`;
    }

          //фильтрация по фио 
            let searchValue = document.getElementById('header-inp').value.toLowerCase().trim();
            clientsCopy.forEach(client => {
                client.fio =  `${client.surname} ${client.name} ${client.lastName} `;
                clientsCopy = filterClients(clientsCopy, 'fio', searchValue);
                })
        

    //сортировка таблицы со сменой направления
    clientsCopy = clientsCopy.sort((a,b) => {
        let sort = a[column] > b[column];
        if(colDir == false) sort = a[column] < b[column];
        if(sort) return -1;

    })

    //отрисовка таблицы
    for (const obj of clientsCopy) {
        const $newTr = $createClient(obj);
        $clientsList.append($newTr);
    }

    if (clientsCopy.length !== 0) {
        document.getElementById('contact_head').style.display = 'table-header-group'; 
        document.querySelector('.main-title').style.textAlign = 'left';
        document.querySelector('.main-title').textContent = 'Клиенты'
    }  else {
        console.log(clientsCopy);
        document.getElementById('contact_head').style.display = 'none';
        document.querySelector('.main-title').style.textAlign = 'center';
        document.querySelector('.main-title').textContent = 'Данные по клиентам отсутствуют'
    }
}
render(clients);

//отрисовка стрелочек сортировки
const arrowDirection = (itemTh, itemSpan) => {
    itemTh.addEventListener('click', () => {
        if(itemTh.classList.contains('sort-down')) {
            itemSpan.classList.add('arrow-up');
            itemSpan.classList.remove('arrow-down');
        } else {
            itemSpan.classList.remove('arrow-up');
            itemSpan.classList.add('arrow-down');
        }
    })
    }


let arrowItems = [...document.querySelectorAll('th[data-column]')];
for (const item of arrowItems) {
    item.addEventListener('click', () => {
        if (item.classList.contains('sort-down')) {
            item.classList.add('sort-up');
            item.classList.remove('sort-down')
        } else {
            item.classList.remove('sort-up');
            item.classList.add('sort-down');
        }
    })
}

let headId = document.querySelector('.head_id'),
    headFio = document.querySelector('.head_fio'),
    headCreatedAt = document.querySelector('.head_createdAt'),
    headChangedAt = document.querySelector('.head_changedAt');

let spanId = document.getElementById('headId'),
    spanFio = document.getElementById('headFio'),
    spanCreatedAt = document.getElementById('headCreatedAt'),
    spanChangedAt = document.getElementById('headChangedAt');

arrowDirection(headId,spanId);
arrowDirection(headFio,spanFio);
arrowDirection(headCreatedAt,spanCreatedAt);
arrowDirection(headChangedAt,spanChangedAt);

//клики по наименованиям шапки
headId.addEventListener('click', () => {
    column = headId.dataset.column;
    colDir = !colDir;
    render(clients);
});
headFio.addEventListener('click', () => {
    column = headFio.dataset.column;
    colDir = !colDir;
    render(clients);
});
headChangedAt.addEventListener('click', () => {
    column = 'updatedAt';
    colDir = !colDir;
    render(clients);
});
headCreatedAt.addEventListener('click', () => {
    column = headCreatedAt.dataset.column;
    colDir = !colDir;
    render(clients);
});

    //СЕЛЕКТ
//отрисовка select для выбора контактов
function createSelectContact(contact=null) {
    let select = document.createElement('select'),
        $optionTel = document.createElement('option'),
        $optionSecondTel = document.createElement('option'),
        $optionEmail = document.createElement('option'),
        $optionVk = document.createElement('option'),
        $optionFacebook = document.createElement('option'),
        $inp = document.createElement('input'),
        selectWrap = document.createElement('div'),
        $btnDeleteSelect = document.createElement('button');

    selectWrap.setAttribute('id','selectWrap')
    select.setAttribute('name', 'type');
    select.setAttribute('id', 'type');
    select.setAttribute('size', '1');
    select.setAttribute('form', 'add-client');
    select.classList.add('js-choice');
    $optionTel.setAttribute('value', 'Телефон');
    $optionSecondTel.setAttribute('value', 'Доп.телефон');
    $optionEmail.setAttribute('value', 'Email');
    $optionVk.setAttribute('value', 'Vk');
    $optionFacebook.setAttribute('value', 'Facebook');
    $inp.setAttribute('type', 'text');
    $inp.setAttribute('name', 'inpValue');
    $inp.setAttribute('id', 'inpValue');
    $inp.classList.add('inp-contacts')
    $inp.setAttribute('placeholder', 'Введите данные контакта');
    $btnDeleteSelect.setAttribute('data-tippy-content', '');
    $btnDeleteSelect.setAttribute('id', 'btn_deleteSelect')

    $optionTel.textContent = 'Телефон';
    $optionSecondTel.textContent = 'Доп.телефон';
    $optionEmail.textContent = 'Email';
    $optionVk.textContent = 'Vk';
    $optionFacebook.textContent = 'Facebook';

    select.append($optionTel, $optionSecondTel, $optionEmail, $optionVk, $optionFacebook);
    selectWrap.append(select, $inp, $btnDeleteSelect);

    $btnDeleteSelect.style.display = 'none';
    $inp.addEventListener('input', (e) => {
        e.preventDefault();
        if($inp.value == '') {
            $btnDeleteSelect.style.display = 'none';
            $inp.style.maxWidth = '265px';
            $inp.style.borderRight = '1px solid #ddd'
        } else {
            if(document.querySelector('span.error-label')) document.querySelector('.error-label').remove();
            $btnDeleteSelect.style.display = 'block';
            $inp.style.maxWidth = '239px';
            $inp.style.borderRight = 'none'
        }
    })


    tippy($btnDeleteSelect, {
        content: ` <strong>Удалить контакт</strong>`,
        allowHTML: true,
    })
    if (contact){
        select.value = contact.type;
        $inp.value = contact.value;
    } 

    document.querySelector('.btn-choices').append(selectWrap);
    //удаление контакта
    let count = [...document.querySelectorAll('#selectWrap')].length;
    $btnDeleteSelect.addEventListener('click', () => {
        count--;
        selectWrap.remove();
        if(!document.querySelector('.btn-choices').innerHTML) styleCartRemove();
        btnCartContacts.style.display = 'block';

        if (document.querySelector('.btn-choices') !== '') {
            document.querySelector('.btn-choices').lastElementChild.style.paddingBottom = "0px";
            document.querySelector('.btn-choices').style.marginBottom = "0px";
        } return;
    })

    return { 
        selectWrap, select, count,
    };
}

//получение введенных способов связи с формы-карточки
function createArrContacts() {
    let contactsList = [];
    const arrInp = [];
    const arrOptions = [];
    const allInput =  document.querySelectorAll('div#selectWrap > input');
    const allSelects = document.querySelectorAll('select');

    [...allSelects].forEach(elem => arrOptions.push(elem.value));

    let emptyValue = [...allInput].find(elem => elem.value == '');
    if (emptyValue)  {
        let errorText = document.createElement('span');
            errorText.textContent = `Ошибка: не заполненный контакт`;
            errorText.classList.add('error-label'); 
            document.querySelector('.error-label-wrap').append(errorText);
            document.querySelector('.error-label-wrap').style.marginBottom = '9px';
            document.querySelector('.btn-add-client-contacts').style.marginBottom = '8px';
        return false
        //выйдет из функции, если не пройдет проверку 

    } else {
        [...allInput].forEach(elem => arrInp.push(elem.value));
    }

    for (let i = 0; i < arrOptions.length; i++) {
        let contactObj = {
            type:arrOptions[i],
            value:arrInp[i]
        }
        if(contactsList.length < step) contactsList.push(contactObj);
    }
    return contactsList;
}
//определение типа контакта и поиск svg картинки
function getObjIcon(arr) {
    let ul = document.createElement('ul');
    ul.classList.add('icon_list');
    arr.forEach(elem => {
        let icon;
        if (elem.type === 'Email'){
            icon = getEmailIconHTML();
        } else if (elem.type === 'Телефон' || elem.type === 'Доп.телефон'){
            icon = getPhoneIconHTML();
        } else if (elem.type === 'Vk'){
            icon = getVkIconHTML();
        } else if (elem.type === 'Facebook'){
            icon = getFbIconHTML();
        }  else {
            icon = getDefaultIconHTML();
        }

        tippy(icon, {
            content: `${elem.type}: <strong>${elem.value}</strong>`,
            allowHTML: true,
        })
        tippy.setDefaultProps({
            delay: 50
        });

        ul.append(icon);
    })
    return ul;
}


//отрисовка svg с введенных контактов
function getEmailIconHTML() {
    let icon = document.createElement('span');
    icon.setAttribute('data-tippy-content', '');
    icon.setAttribute('id', 'iconItem');
    icon.innerHTML = 
    `<svg id='emailItem' width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path opacity="0.7" fill-rule="evenodd" clip-rule="evenodd" d="M8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16ZM4 5.75C4 5.3375 4.36 5 4.8 5H11.2C11.64 5 12 5.3375 12 5.75V10.25C12 10.6625 11.64 11 11.2 11H4.8C4.36 11 4 10.6625 4 10.25V5.75ZM8.424 8.1275L11.04 6.59375C11.14 6.53375 11.2 6.4325 11.2 6.32375C11.2 6.0725 10.908 5.9225 10.68 6.05375L8 7.625L5.32 6.05375C5.092 5.9225 4.8 6.0725 4.8 6.32375C4.8 6.4325 4.86 6.53375 4.96 6.59375L7.576 8.1275C7.836 8.28125 8.164 8.28125 8.424 8.1275Z" fill="#9873FF"/>
    </svg>`
    return icon;
}
function getPhoneIconHTML() {
    let icon = document.createElement('span');
    icon.setAttribute('data-tippy-content', '');
    icon.setAttribute('id', 'iconItem');
    icon.innerHTML = 
    `<svg id='phoneItem' width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g opacity="0.7">
    <circle cx="8" cy="8" r="8" fill="#9873FF"/>
    <path d="M11.56 9.50222C11.0133 9.50222 10.4844 9.41333 9.99111 9.25333C9.83556 9.2 9.66222 9.24 9.54222 9.36L8.84444 10.2356C7.58667 9.63556 6.40889 8.50222 5.78222 7.2L6.64889 6.46222C6.76889 6.33778 6.80444 6.16444 6.75556 6.00889C6.59111 5.51556 6.50667 4.98667 6.50667 4.44C6.50667 4.2 6.30667 4 6.06667 4H4.52889C4.28889 4 4 4.10667 4 4.44C4 8.56889 7.43556 12 11.56 12C11.8756 12 12 11.72 12 11.4756V9.94222C12 9.70222 11.8 9.50222 11.56 9.50222Z" fill="white"/>
    </g>
    </svg>`
    return icon;
}
function getVkIconHTML() {
    let icon = document.createElement('span');
    icon.setAttribute('data-tippy-content', '');
    icon.setAttribute('id', 'iconItem');
    icon.innerHTML = 
    `<svg id='vkItem' width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g opacity="0.7">
    <path d="M8 0C3.58187 0 0 3.58171 0 8C0 12.4183 3.58187 16 8 16C12.4181 16 16 12.4183 16 8C16 3.58171 12.4181 0 8 0ZM12.058 8.86523C12.4309 9.22942 12.8254 9.57217 13.1601 9.97402C13.3084 10.1518 13.4482 10.3356 13.5546 10.5423C13.7065 10.8371 13.5693 11.1604 13.3055 11.1779L11.6665 11.1776C11.2432 11.2126 10.9064 11.0419 10.6224 10.7525C10.3957 10.5219 10.1853 10.2755 9.96698 10.037C9.87777 9.93915 9.78382 9.847 9.67186 9.77449C9.44843 9.62914 9.2543 9.67366 9.1263 9.90707C8.99585 10.1446 8.96606 10.4078 8.95362 10.6721C8.93577 11.0586 8.81923 11.1596 8.43147 11.1777C7.60291 11.2165 6.81674 11.0908 6.08606 10.6731C5.44147 10.3047 4.94257 9.78463 4.50783 9.19587C3.66126 8.04812 3.01291 6.78842 2.43036 5.49254C2.29925 5.2007 2.39517 5.04454 2.71714 5.03849C3.25205 5.02817 3.78697 5.02948 4.32188 5.03799C4.53958 5.04143 4.68362 5.166 4.76726 5.37142C5.05633 6.08262 5.4107 6.75928 5.85477 7.38684C5.97311 7.55396 6.09391 7.72059 6.26594 7.83861C6.45582 7.9689 6.60051 7.92585 6.69005 7.71388C6.74734 7.57917 6.77205 7.43513 6.78449 7.29076C6.82705 6.79628 6.83212 6.30195 6.75847 5.80943C6.71263 5.50122 6.53929 5.30218 6.23206 5.24391C6.07558 5.21428 6.0985 5.15634 6.17461 5.06697C6.3067 4.91245 6.43045 4.81686 6.67777 4.81686L8.52951 4.81653C8.82136 4.87382 8.88683 5.00477 8.92645 5.29874L8.92808 7.35656C8.92464 7.47032 8.98521 7.80751 9.18948 7.88198C9.35317 7.936 9.4612 7.80473 9.55908 7.70112C10.0032 7.22987 10.3195 6.67368 10.6029 6.09801C10.7279 5.84413 10.8358 5.58142 10.9406 5.31822C11.0185 5.1236 11.1396 5.02785 11.3593 5.03112L13.1424 5.03325C13.195 5.03325 13.2483 5.03374 13.3004 5.04274C13.6009 5.09414 13.6832 5.22345 13.5903 5.5166C13.4439 5.97721 13.1596 6.36088 12.8817 6.74553C12.5838 7.15736 12.2661 7.55478 11.9711 7.96841C11.7001 8.34652 11.7215 8.53688 12.058 8.86523Z" fill="#9873FF"/>
    </g>
    </svg>`
    return icon;
}
function getFbIconHTML() {
    let icon = document.createElement('span');
    icon.setAttribute('data-tippy-content', '');
    icon.setAttribute('id', 'iconItem');
    icon.innerHTML = 
    `<svg  id='fbItem' width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g opacity="0.7">
    <path d="M7.99999 0C3.6 0 0 3.60643 0 8.04819C0 12.0643 2.928 15.3976 6.75199 16V10.3775H4.71999V8.04819H6.75199V6.27309C6.75199 4.25703 7.94399 3.14859 9.77599 3.14859C10.648 3.14859 11.56 3.30121 11.56 3.30121V5.28514H10.552C9.55999 5.28514 9.24799 5.90362 9.24799 6.53815V8.04819H11.472L11.112 10.3775H9.24799V16C11.1331 15.7011 12.8497 14.7354 14.0879 13.2772C15.3261 11.819 16.0043 9.96437 16 8.04819C16 3.60643 12.4 0 7.99999 0Z" fill="#9873FF"/>
    </g>
    </svg>`
    return icon;
}
function getDefaultIconHTML() {
    let icon = document.createElement('span');
    icon.setAttribute('data-tippy-content', '');
    icon.setAttribute('id', 'iconItem');
    icon.innerHTML = 
    `<svg id='defaultItem' width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path opacity="0.7" fill-rule="evenodd" clip-rule="evenodd" d="M8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16ZM3 8C3 5.24 5.24 3 8 3C10.76 3 13 5.24 13 8C13 10.76 10.76 13 8 13C5.24 13 3 10.76 3 8ZM9.5 6C9.5 5.17 8.83 4.5 8 4.5C7.17 4.5 6.5 5.17 6.5 6C6.5 6.83 7.17 7.5 8 7.5C8.83 7.5 9.5 6.83 9.5 6ZM5 9.99C5.645 10.96 6.75 11.6 8 11.6C9.25 11.6 10.355 10.96 11 9.99C10.985 8.995 8.995 8.45 8 8.45C7 8.45 5.015 8.995 5 9.99Z" fill="#9873FF"/>
    </svg>`
    return icon;
}

buttonMain.addEventListener('click', async () => {
    let count = 0;
    showCover();
    createForm();
    clientCart.classList.add('modal-show');
    document.querySelector('.secondary-title').textContent = 'Новый клиент';
    document.querySelector('.title_wrap').append(createModalClose());
    if(document.querySelector('span.error-label')) document.querySelector('.error-label').remove();
    
    //кнопки
    document.querySelector('.modal_close').setAttribute('id', 'btnNewClientClose');
    document.querySelector('.btn-add-client-contacts').setAttribute('id', 'btnNewAddContacts');
    document.querySelector('.btn-save').setAttribute('id', 'btnNewClientSave');
    document.querySelector('.btn-save').setAttribute('type', 'submit');
    document.querySelector('.btn-cancel').setAttribute('id', 'btnNewClientCancel');

    document.querySelector('.add-client').setAttribute('id', 'formNewClient');

    //на крест 
    document.getElementById('btnNewClientClose').addEventListener('click', (e) => {
        e.preventDefault();
        formNewClient.reset();
        clearForm();
        document.querySelector('.add-client').remove();
        document.querySelector('.title_wrap').remove();
    });

    //добавление контактов
    document.getElementById('btnNewAddContacts').addEventListener('click', (e) => {
        btnCartContacts = document.getElementById('btnNewAddContacts');
        count = [...document.querySelectorAll('#selectWrap')].length;
        e.preventDefault();
        createSelectContact();
        styleCartAdd();
        addChoice();
        count++;

        document.querySelectorAll('#selectWrap').forEach(elem => {
            elem.style.paddingBottom = "15px";
        })
        if (count < 10) {
            document.querySelector('.btn-choices').lastElementChild.style.paddingBottom = "0px";
        } else {
            document.querySelector('.btn-choices').lastElementChild.style.paddingBottom = "25px";
            document.querySelector('.btn-choices').style.marginBottom = "25px";
            btnCartContacts.style.display = 'none';
        }
    });

    //сабмит формы
    document.getElementById('formNewClient').addEventListener('submit', async (e) => {
        e.preventDefault();
        // if (validation(document.getElementById('formNewClient')) == true) {
            let strSurname = document.getElementById('surname').value.trim(),
                strName = document.getElementById('name').value.trim(),
                strLastname = document.getElementById('lastname').value.trim();

            (strLastname == '') ? '' : `${strLastname[0].toUpperCase() + strLastname.slice(1)}`;

            let newStrSurname = strSurname[0].toUpperCase() + strSurname.slice(1),
                newStrName = strName[0].toUpperCase() + strName.slice(1);

            //при ошибке в создании контактов выйдем из функции 
            if(!createArrContacts()) {
                return
            }

            let newClient = {
                surname: newStrSurname,
                name: newStrName,
                lastName: strLastname,
                contacts: createArrContacts(),
            }

            //выполняем запрос на сервер на создание клиента
            await serverAdd(newClient);
            //запрашиваем всех клиентов и рендерим новый массив клиентов 
            clients = await serverLoad();
            render(clients);
            clearForm();
            document.querySelector('.title_wrap').remove();
            document.querySelector('.add-client').remove();
        // }
        
    });
    //отмена
    document.getElementById('btnNewClientCancel').addEventListener('click', () => {
        clearForm();
        document.querySelector('.title_wrap').remove();
        document.querySelector('.add-client').remove();
    })

    
})
//обработчик поиска Клиента
let $filter = document.getElementById('header-inp');
let delay = 1000;
$filter.addEventListener('input', (e) => { 
    e.preventDefault();
    setTimeout(async function() {
        clients = await serverLoad($filter.value);
        render(clients);
    },delay);
    
})

//затемнение фона 
function showCover() {
    let coverDiv = document.createElement('div');
    coverDiv.id = 'cover-div';
    document.body.style.overflowY = 'hidden';
    document.body.append(coverDiv);

}
function hideCover() {
    document.getElementById('cover-div').remove();
    document.body.style.overflowY = '';
}







