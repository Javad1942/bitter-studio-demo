// Fictional orders shared by the paper receipt and the studio owner's private chat.
const product={code:'BT–S01',heading:'سفارش تازه',detail:'طراحی سایت · چفت',name:'رها نوری'};
const booking={code:'BT–R02',heading:'نوبت تازه',detail:'جلسهٔ طراحی · ساعت ۱۰',name:'رها نوری'};
export const sampleOrder=isBooking=>isBooking?booking:product;
