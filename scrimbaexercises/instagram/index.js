const container = document.querySelector("#posts");

const posts = [
  {
    name: "Vincent van Gogh",
    username: "vincey1853",
    location: "Zundert, Netherlands",
    avatar: "images/avatar-vangogh.jpg",
    post: "images/post-vangogh.jpg",
    comment: "just took a few mushrooms lol",
    likes: 21,
  },
  {
    name: "Gustave Courbet",
    username: "gus1819",
    location: "Ornans, France",
    avatar: "images/avatar-courbet.jpg",
    post: "images/post-courbet.jpg",
    comment: "i'm feelin a bit stressed tbh",
    likes: 4,
  },
  {
    name: "Joseph Ducreux",
    username: "jd1735",
    location: "Paris, France",
    avatar: "images/avatar-ducreux.jpg",
    post: "images/post-ducreux.jpg",
    comment:
      "gm friends! which coin are YOU stacking up today?? post below and WAGMI!",
    likes: 152,
  },
];

let postHtml = "";

posts.forEach((post) => {
  postHtml += `
  <article id='#post'>
    <section class="author-details">
      <img
        src="${post.avatar}"
        alt="A avatar of ${post.name}"
        class="headshot poster-avatar"
      />
      <section class="poster-user-info text">
        <p class="poster-name"><b>${post.name}</b></p>
        <p class="poster-location">${post.location}</p>
      </section>
    </section>
    <section class="photo">
      <img
        class="post-img"
        src="${post.post}"
        alt="Painted picture by ${post.name}"
      />
    </section>
    <section class="reaction-zone">
      <section class="action-icons">
        <img
          class="icon"
          src="./images/icon-heart.png"
          alt="heart icon, when clicked indicates to user you like the photo"
        />
        <img
          class="icon"
          src="./images/icon-comment.png"
          alt="message bubble icon routes you to comment on picture when clicked"
        />
        <img
          class="icon"
          src="./images/icon-dm.png"
          alt="paper plane icon meant to direct message the user"
        />
      </section>
      <section class="post-likes text"><b>${post.likes} likes</b></section>
      <section class="caption">
        <p class="poster-username text">
          <b>${post.username}</b>
          <span class="poster-comment" class="text"
            >${post.comment}</span
          >
        </p>
      </section>
    </section>
  </article>
  `;
});

container.innerHTML = postHtml;
