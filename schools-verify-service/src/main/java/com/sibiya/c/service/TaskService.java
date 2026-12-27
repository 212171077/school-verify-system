package com.sibiya.c.service;

import com.sibiya.c.model.dto.TaskResponse;
import com.sibiya.c.model.entities.Task;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.lookups.AppConfig;
import com.sibiya.c.repository.entities.TaskRepository;
import com.sibiya.c.repository.entities.UserRepository;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import javax.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class TaskService {
  private TaskRepository repository;
  private UserRepository userRepository;
  private AppConfigService appConfigService;

  @CacheEvict(value = "tasks", allEntries = true)
  public void saveTask(Task task) {
    if (task.getId() == null) {
      task.setCreateDate(new Date());
    } else {
      task.setLastUpdateDate(new Date());
    }
    repository.save(task);
  }

  @CacheEvict(value = "tasks", allEntries = true)
  public void deleteTask(Task task) {
    task.setDeleted(true);
    repository.save(task);
  }

  @Cacheable("tasks")
  public List<Task> findAllTask() {
    return repository.findAll();
  }

  public Task findById(Long parseLong) {
    return repository.findByIdAndDeletedAndCompleted(parseLong, false, false);
  }

  public List<Task> findByUserAndDeletedAndCompleted(User user) {
    return repository.findByUserAndDeletedAndCompleted(user, false, false);
  }

  public List<Task> findByUserAndDeleted(User user) {
    return repository.findByUserAndDeleted(user, false);
  }

  public List<TaskResponse> findUserTasks(Long id) {
    List<TaskResponse> list = new ArrayList<>();
    User user = userRepository.findByIdAndDeleted(id, false);
    if (user == null) return list;
    List<Task> tasks = findByUserAndDeletedAndCompleted(user);
    for (Task task : tasks) {
      TaskResponse response = new TaskResponse();
      BeanUtils.copyProperties(task, response);
      response.setUrl(task.getUrl().concat("&task-id=".concat(String.valueOf(task.getId()))));
      response.setImage(getImage(task));
      list.add(response);
    }
    return list;
  }

  private String getImage(Task task) {
    AppConfig displayDefaultImg = appConfigService.findByCode("DISPLAY_DEFAULT_IMAGES").get(0);
    if (Boolean.parseBoolean(displayDefaultImg.getDescription())) {
      return appConfigService.findByCode("DEFAULT_TASK_IMAGE").get(0).getDescription();
    } else {
      AppConfig imageUrlAppConfig = appConfigService.findByCode("IMAGES_URL").get(0);
      return imageUrlAppConfig
          .getDescription()
          .concat(
              task.getImage() == null || task.getImage().isEmpty()
                  ? "task-done-flat.png"
                  : task.getImage());
    }
  }

  @CacheEvict(value = "tasks", allEntries = true)
  public void completeTask(@NotNull Long taskId) {
    Task task = findById(taskId);
    if (task != null) {
      task.setCompleted(true);
      task.setLastUpdateDate(new Date());
      repository.save(task);
    } else {
      throw new IllegalArgumentException("Task with ID " + taskId + " does not exist.");
    }
  }
}
