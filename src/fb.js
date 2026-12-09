// Мост между интерфейсом и Firebase / Android.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import cfg from './firebase-config.js';

firebase.initializeApp(cfg);
const auth = firebase.auth();
const db = firebase.firestore();
db.enablePersistence({ synchronizeTabs: true }).catch(() => {});

const DOMAIN = '@dz-app.local';
const native = Capacitor.isNativePlatform();

async function scheduleAlarms(alarms) {
  if (!native) return;
  try {
    const perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return;
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
    const list = [];
    let id = 1;
    for (const a of alarms.filter(a => a.on)) {
      const [hour, minute] = a.time.split(':').map(Number);
      const days = a.days && a.days.length ? a.days : [null];
      for (const d of days) {
        const on = { hour, minute };
        if (d !== null) on.weekday = d + 1; // 1 = воскресенье
        list.push({ id: id++, title: 'Будильник ' + a.time, body: a.label || 'Пора вставать!', schedule: { on, allowWhileIdle: true }, channelId: 'alarms' });
      }
    }
    try { await LocalNotifications.createChannel({ id: 'alarms', name: 'Будильники', importance: 5, vibration: true }); } catch (e) {}
    if (list.length) await LocalNotifications.schedule({ notifications: list });
  } catch (e) { console.warn('alarms', e); }
}

window.DZ = {
  db, native,
  onAuth: cb => auth.onAuthStateChanged(u => cb(u ? u.email.replace(DOMAIN, '') : null)),
  signIn: (login, pass) => auth.signInWithEmailAndPassword(login + DOMAIN, pass),
  signUp: (login, pass) => auth.createUserWithEmailAndPassword(login + DOMAIN, pass).then(c => c.user.uid),
  signOut: () => auth.signOut(),
  uid: () => auth.currentUser && auth.currentUser.uid,
  scheduleAlarms
};
window.dispatchEvent(new Event('dz-ready'));
