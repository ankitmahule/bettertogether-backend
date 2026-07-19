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

const point = (index) => [72.82 + (index % 10) * 0.012, 19.02 + Math.floor(index / 10) * 0.01];
const names = ['Aarav', 'Diya', 'Kabir', 'Ananya', 'Vihaan', 'Isha', 'Arjun', 'Meera', 'Rohan', 'Sara'];
const categories = ['roads', 'waste', 'water', 'safety', 'streetlight', 'environment'];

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
  const users = await User.find({ email: /@bettertogether\.local$/ }).sort({ email: 1 });
  const userIds = users.map((user) => user._id);
  const oldMeetings = await Meeting.find({ creator: { $in: userIds } }).select('_id');

  await Promise.all([
    Session.deleteMany({ user: { $in: userIds } }),
    Post.deleteMany({ author: { $in: userIds } }),
    Issue.deleteMany({ reporter: { $in: userIds } }),
    Connection.deleteMany({ $or: [{ requester: { $in: userIds } }, { recipient: { $in: userIds } }] }),
    Notification.deleteMany({ recipient: { $in: userIds } }),
    MeetingInvitation.deleteMany({ meeting: { $in: oldMeetings.map((meeting) => meeting._id) } }),
    Meeting.deleteMany({ creator: { $in: userIds } }),
  ]);

  await Session.insertMany(users.map((user, index) => ({ user: user._id, tokenId: `demo-session-${index + 1}`, expiresAt: new Date(Date.now() + 30 * 86400000) })));
  await Connection.insertMany(Array.from({ length: 40 }, (_, index) => ({ requester: users[index]._id, recipient: users[index + 40]._id, status: index % 3 === 0 ? 'pending' : 'accepted' })));

  const posts = await Post.insertMany(users.map((user, index) => ({
    author: user._id,
    content: `Demo community update #${index + 1}: working together to improve our neighborhood.`,
    visibility: 'public',
    media: index % 8 === 0 ? [{ url: `https://picsum.photos/seed/bettertogether-${index + 1}/1000/700`, type: 'image' }] : [],
    likes: [users[(index + 1) % 100]._id, users[(index + 7) % 100]._id],
    comments: index % 4 === 0 ? [{ author: users[(index + 2) % 100]._id, content: 'Thanks for sharing this community update!' }] : [],
  })));

  const issues = await Issue.insertMany(Array.from({ length: 15 }, (_, index) => ({
    reporter: users[index]._id,
    title: `Demo ${categories[index % categories.length]} issue ${index + 1}`,
    description: `This is a realistic demo report for a ${categories[index % categories.length]} concern in the local area.`,
    category: categories[index % categories.length],
    location: { type: 'Point', coordinates: point(index) },
    address: `Demo Street ${index + 1}, Mumbai`,
    status: index % 5 === 0 ? 'resolved' : index % 3 === 0 ? 'in_progress' : 'open',
    endorsements: [users[(index + 3) % 100]._id, users[(index + 9) % 100]._id],
    resolution: index % 5 === 0 ? { note: 'Demo resolution completed by the community.', resolvedAt: new Date(), resolvedBy: users[index]._id } : undefined,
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

  console.log(JSON.stringify({ users: users.length, sessions: users.length, posts: posts.length, connections: 40, issues: issues.length, meetings: meetings.length, notifications: 5 }, null, 2));
}

seed().then(() => mongoose.disconnect()).catch(async (error) => { console.error('Seed failed:', error.message); await mongoose.disconnect(); process.exit(1); });
