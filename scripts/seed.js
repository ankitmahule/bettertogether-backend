const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDatabase = require('../src/config/database');
const User = require('../src/models/User');
const Session = require('../src/models/Session');
const Post = require('../src/models/Post');
const Issue = require('../src/models/Issue');
const Connection = require('../src/models/Connection');
const Meeting = require('../src/models/Meeting');
const MeetingInvitation = require('../src/models/MeetingInvitation');
const Notification = require('../src/models/Notification');
const Authority = require('../src/models/Authority');

const point = (index) => [72.82 + (index % 10) * 0.012, 19.02 + Math.floor(index / 10) * 0.01];
const names = ['Aarav', 'Diya', 'Kabir', 'Ananya', 'Vihaan', 'Isha', 'Arjun', 'Meera', 'Rohan', 'Sara'];
const categories = ['roads', 'waste', 'water', 'safety', 'streetlight', 'environment'];
const updates = [
  'Residents completed a weekend cleanup at the neighborhood park.',
  'The new streetlight repair request has been acknowledged by the ward office.',
  'Volunteers planted native saplings along the community walkway today.',
  'A water-saving awareness session helped families reduce daily usage.',
  'Thank you to everyone who joined the community safety walk.',
  'The local recycling collection point is open every Saturday morning.',
  'Our neighborhood meeting collected practical ideas for safer crossings.',
  'Residents worked together to clear litter near the school entrance.',
  'The pothole report received enough endorsements for priority review.',
  'A new composting initiative is looking for interested households.',
];
const authorityAccounts = [
  { name: 'Aditi Kulkarni', username: 'mla_mumbai_south', email: 'mla.mumbai.south@bettertogether.local', designation: 'MLA', department: 'Maharashtra Legislative Assembly', region: { state: 'Maharashtra', district: 'Mumbai City', city: 'Mumbai', area: 'South Mumbai', pincode: '400001' } },
  { name: 'Rahul Deshmukh', username: 'bmc_mumbai', email: 'municipal.mumbai@bettertogether.local', designation: 'Municipal Corporation', department: 'Brihanmumbai Municipal Corporation', region: { state: 'Maharashtra', district: 'Mumbai City', city: 'Mumbai', area: 'Mumbai', pincode: '400001' } },
  { name: 'Neha Sharma', username: 'collector_mumbai', email: 'collector.mumbai@bettertogether.local', designation: 'Collector', department: 'District Collectorate', region: { state: 'Maharashtra', district: 'Mumbai City', city: 'Mumbai', area: 'Mumbai', pincode: '400001' } },
  { name: 'Vikram Patil', username: 'localhead_andheri', email: 'localhead.andheri@bettertogether.local', designation: 'Local Head', department: 'Andheri Community Office', region: { state: 'Maharashtra', district: 'Mumbai Suburban', city: 'Mumbai', area: 'Andheri', pincode: '400053' } },
  { name: 'Priya Nair', username: 'areahead_bandra', email: 'areahead.bandra@bettertogether.local', designation: 'Area Head', department: 'Bandra Area Office', region: { state: 'Maharashtra', district: 'Mumbai Suburban', city: 'Mumbai', area: 'Bandra', pincode: '400050' } },
];

async function seed() {
  await connectDatabase();
  const password = await bcrypt.hash('DemoPass123', 12);
  const operations = Array.from({ length: 100 }, (_, index) => {
    const number = index + 1;
    return {
      updateOne: {
        filter: { email: `demo.user${number}@bettertogether.local` },
        update: {
          $set: {
            name: `${names[index % names.length]} Demo ${number}`,
            username: `demo_user_${number}`,
            password,
            role: 'resident',
            avatarUrl: `https://i.pravatar.cc/160?img=${(number % 70) + 1}`,
            bio: `BetterTogether demo community member #${number}.`,
            interests: [categories[index % categories.length], categories[(index + 2) % categories.length]],
            currentLocation: { type: 'Point', coordinates: point(index) },
            locationUpdatedAt: new Date(),
          },
        },
        upsert: true,
      },
    };
  });
  await User.bulkWrite(operations);
  await User.bulkWrite(authorityAccounts.map((account) => ({ updateOne: { filter: { email: account.email }, update: { $set: { name: account.name, username: account.username, email: account.email, password, role: 'authority', bio: `${account.designation} for ${account.region.area}, ${account.region.city}.`, interests: ['community', 'civic services'] } }, upsert: true } })));
  const authorityUsers = await User.find({ email: { $in: authorityAccounts.map((account) => account.email) } });
  await Authority.bulkWrite(authorityAccounts.map((account) => {
    const user = authorityUsers.find((candidate) => candidate.email === account.email);
    return { updateOne: { filter: { user: user._id }, update: { $set: { user: user._id, designation: account.designation, department: account.department, region: account.region, contactEmail: account.email, active: true } }, upsert: true } };
  }));
  const users = await User.find({ email: /@bettertogether\.local$/, role: 'resident' }).sort({ email: 1 });
  const userIds = users.map((user) => user._id);
  const seedUserIds = [...userIds, ...authorityUsers.map((user) => user._id)];
  const oldMeetings = await Meeting.find({ creator: { $in: seedUserIds } }).select('_id');

  await Promise.all([
    Session.deleteMany({ user: { $in: seedUserIds } }),
    Post.deleteMany({ author: { $in: seedUserIds } }),
    Issue.deleteMany({ reporter: { $in: seedUserIds } }),
    Connection.deleteMany({ $or: [{ requester: { $in: seedUserIds } }, { recipient: { $in: seedUserIds } }] }),
    Notification.deleteMany({ recipient: { $in: seedUserIds } }),
    MeetingInvitation.deleteMany({ meeting: { $in: oldMeetings.map((meeting) => meeting._id) } }),
    Meeting.deleteMany({ creator: { $in: userIds } }),
  ]);

  await Session.insertMany(users.map((user, index) => ({ user: user._id, tokenId: `demo-session-${index + 1}`, expiresAt: new Date(Date.now() + 30 * 86400000) })));
  await Connection.insertMany(Array.from({ length: 40 }, (_, index) => ({ requester: users[index]._id, recipient: users[index + 40]._id, status: index % 3 === 0 ? 'pending' : 'accepted' })));

  const posts = await Post.insertMany(users.map((user, index) => ({
    author: user._id,
    content: `${updates[index % updates.length]} Community update ${index + 1}.`,
    visibility: 'public',
    media: index % 8 === 0 ? [{ url: `https://picsum.photos/seed/bettertogether-${index + 1}/1000/700`, type: 'image' }] : [],
    likes: [users[(index + 1) % 100]._id, users[(index + 7) % 100]._id],
    shares: index % 5 === 0 ? [users[(index + 4) % 100]._id] : [],
    comments: index % 4 === 0 ? [{ author: users[(index + 2) % 100]._id, content: 'Thanks for sharing this community update!' }] : [],
  })));

  // Keep a healthy mix of local activity for every seeded user: 30 active reports
  // and 10 resolved reports are distributed across the same 50 km neighbourhood.
  const issues = await Issue.insertMany(Array.from({ length: 40 }, (_, index) => ({
    reporter: users[index]._id, reporterName: users[index].name,
    title: `Demo ${categories[index % categories.length]} issue ${index + 1}`,
    description: `This is a realistic demo report for a ${categories[index % categories.length]} concern in the local area.`,
    category: categories[index % categories.length],
    location: { type: 'Point', coordinates: point(index) },
    address: `Demo Street ${index + 1}, Mumbai`,
    status: index % 4 === 0 ? 'resolved' : index % 3 === 0 ? 'in_progress' : 'open',
    endorsements: [users[(index + 3) % 100]._id, users[(index + 9) % 100]._id],
    resolution: index % 4 === 0 ? { note: 'Demo resolution completed by the community.', resolvedAt: new Date(), resolvedBy: users[index]._id } : undefined,
  })));

  const meetings = await Meeting.insertMany(Array.from({ length: 3 }, (_, index) => ({
    creator: users[index]._id,
    title: ['Neighborhood Cleanup', 'Water Conservation Forum', 'Community Safety Walk'][index],
    description: 'A BetterTogether demo meeting for local residents.',
    startsAt: new Date(Date.now() + (index + 2) * 86400000),
    endsAt: new Date(Date.now() + (index + 2) * 86400000 + 2 * 3600000),
    location: { type: 'Point', coordinates: point(index) },
    address: `Community Center ${index + 1}, Mumbai`, capacity: 50,
  })));
  await MeetingInvitation.insertMany(meetings.flatMap((meeting, meetingIndex) => Array.from({ length: 8 }, (_, index) => ({ meeting: meeting._id, inviter: users[meetingIndex]._id, invitee: users[meetingIndex * 10 + index + 1]._id, status: index % 3 === 0 ? 'accepted' : 'pending' }))));
  await Notification.insertMany(Array.from({ length: 5 }, (_, index) => ({ recipient: users[index + 1]._id, actor: users[index]._id, type: index % 2 ? 'meeting_invitation' : 'issue_endorsement', message: index % 2 ? `You were invited to ${meetings[index % meetings.length].title}` : `${users[index].name} endorsed your reported issue`, resourceType: index % 2 ? 'meeting' : 'issue', resourceId: index % 2 ? meetings[index % meetings.length]._id : issues[index]._id })));

  console.log(JSON.stringify({ residents: users.length, authorities: authorityAccounts.length, sessions: users.length, posts: posts.length, connections: 40, issues: issues.length, meetings: meetings.length, notifications: 5 }, null, 2));
}

seed().then(() => mongoose.disconnect()).catch(async (error) => { console.error('Seed failed:', error.message); await mongoose.disconnect(); process.exit(1); });
