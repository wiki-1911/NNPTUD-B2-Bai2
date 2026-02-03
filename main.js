let maxId = 0; 
async function LoadData() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json();
        let body = document.getElementById("table-body");
        body.innerHTML = "";
        maxId = 0;

        for (const post of posts) {

            let idNum = parseInt(post.id);
            if (idNum > maxId) maxId = idNum;

            body.innerHTML += `<tr>
  <td style="text-decoration:${post.isDeleted ? "line-through" : "none"};">${post.id}</td>
  <td style="text-decoration:${post.isDeleted ? "line-through" : "none"};">${post.title}</td>
  <td style="text-decoration:${post.isDeleted ? "line-through" : "none"};">${post.views}</td>
  <td>
    ${post.isDeleted ? "" : `<input type='submit' value='delete' onclick='Delete(${post.id})'/>`}
  </td>
  <td>
    <button onclick="ShowComments('${post.id}')">Xem comments</button>
  </td>
</tr>`;
        }
    } catch (error) {
        console.log(error);
    }
}

async function Save() {
    let id = document.getElementById("id_txt").value.trim();
    let title = document.getElementById("title_txt").value;
    let views = document.getElementById("view_txt").value;

    if (id === "") {
        id = (maxId + 1).toString();
    }

    let getItem = await fetch("http://localhost:3000/posts/" + id);

    if (getItem.ok) {
        await fetch('http://localhost:3000/posts/' + id,
            {
                method: 'PUT',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(
                    {
                        id: id,
                        title: title,
                        views: views,
                        isDeleted: false
                    }
                )
            });

        console.log("edit du lieu thanh cong");

    } else {
        await fetch('http://localhost:3000/posts',
            {
                method: 'POST',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(
                    {
                        id: id,
                        title: title,
                        views: views,
                        isDeleted: false
                    }
                )
            });

        console.log("them du lieu thanh cong");
    }

    LoadData();
}

async function Delete(id) {
    let getRes = await fetch("http://localhost:3000/posts/" + id);
    let post = await getRes.json();
    let res = await fetch('http://localhost:3000/posts/' + id, {
        method: 'PUT',
        headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(
                    {
                        id: post.id,
                        title: post.title,
                        views: post.views,
                        isDeleted: true
                    }
                )
    });
    if (res.ok) {
        console.log("xoa thanh cong");
    }
    LoadData();
}

async function LoadComments() {
    let res = await fetch("http://localhost:3000/comments");
    let comments = await res.json();

    let body = document.getElementById("comment-body");
    body.innerHTML = "";

    for (const c of comments) {
        body.innerHTML += `
        <tr>
            <td>${c.id}</td>
            <td>${c.text}</td>
            <td>${c.postId}</td>
            <td>
                <button onclick="DeleteComment('${c.id}')">Delete</button>
            </td>
        </tr>
        `;
    }
}

async function SaveComment() {

    let idInput = document.getElementById("c_id").value.trim();
    let text = document.getElementById("c_text").value;
    let postId = window.currentPostId;

    if (!postId) {
        alert("Bạn phải bấm XEM COMMENTS của một post trước!");
        return;
    }

    if (idInput !== "") {

        let resCheck = await fetch("http://localhost:3000/comments/" + idInput);

        if (resCheck.ok) {
            await fetch("http://localhost:3000/comments/" + idInput, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: idInput,
                    text: text,
                    postId: postId
                })
            });

            console.log("Cập nhật comment thành công");
            ShowComments(postId);
            return;
        }
    }

    let resAll = await fetch("http://localhost:3000/comments");
    let arr = await resAll.json();

    let max = 0;
    arr.forEach(c => {
        let n = parseInt(c.id);
        if (n > max) max = n;
    });

    let newId = (max + 1).toString();

    await fetch("http://localhost:3000/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            id: newId,
            text: text,
            postId: postId
        })
    });

    console.log("Thêm comment mới thành công");
    ShowComments(postId);
}



async function DeleteComment(id) {
    await fetch("http://localhost:3000/comments/" + id, {
        method: "DELETE"
    });

    console.log("Xóa comment thành công");
    LoadComments();
}

async function ShowComments(postId) {

    document.getElementById("comment-section").style.display = "block";
    document.getElementById("currentPost").innerText = postId;

    window.currentPostId = postId;

    let res = await fetch("http://localhost:3000/comments?postId=" + postId);
    let comments = await res.json();

    let body = document.getElementById("comment-body");
    body.innerHTML = "";

    comments.forEach(c => {
        body.innerHTML += `
        <tr>
            <td>${c.id}</td>
            <td>${c.text}</td>
            <td>
                <button onclick="DeleteComment('${c.id}')">Delete</button>
            </td>
        </tr>
        `;
    });
}



LoadComments();
LoadData();
