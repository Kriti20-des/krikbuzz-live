
const EventEmitter = require("events");

const liveHub = new EventEmitter();

// A ball is published only after it has been saved to MongoDB.
const publishBall = (ball) => {
  liveHub.emit("ball", ball);
};

module.exports = {
  liveHub,
  publishBall
};
