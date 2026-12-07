// Fictional orders shared by the paper receipt and the studio owner's private chat.
const product={code:'BT–S01',heading:'سفارش تازه',detail:'طراحی سایت · چفت',site:'چفت',slug:'cheft',url:'../design-preview.html?name=cheft',name:'رها نوری'};
const booking={code:'BT–R02',heading:'نوبت تازه',detail:'جلسهٔ طراحی · ساعت ۱۰',site:'آتلیهٔ نور',slug:'atelier',url:'../templates/atelier/index.html',name:'رها نوری'};
export const sampleOrder=isBooking=>isBooking?booking:product;
